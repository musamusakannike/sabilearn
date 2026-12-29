'use client';

import { create } from 'zustand';
import api, { authApi, userApi } from '@/lib/api';
import { User, IUserSettings } from '@/lib/types';

/**
 * Every page uses this store, but only login and sign-up need Firebase, so it is loaded on demand.
 * Pages with a Google button call this early: browsers block a popup that opens long after the click.
 */
export const loadGoogleSignIn = () => Promise.all([import('@/lib/firebase'), import('firebase/auth')]);

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  /** False until the saved session has been read. The server cannot read it, so the first render must not depend on it. */
  hydrated: boolean;
  hydrate: () => void;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: { firstName: string; lastName: string; email: string; password: string; level: string }) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  fetchMe: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<{ success: boolean; error?: string }>;
  updateSettings: (settings: Partial<IUserSettings>) => Promise<{ success: boolean; error?: string }>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  hydrated: false,

  hydrate: () => {
    if (get().hydrated) return;
    let token: string | null = null;
    let user: User | null = null;
    try {
      token = localStorage.getItem('sabilearn_token');
      user = token ? JSON.parse(localStorage.getItem('sabilearn_user') || 'null') : null;
    } catch {
      // Storage blocked or a damaged copy: fetchMe loads the account again.
    }
    set({ token, user, isAuthenticated: Boolean(token), hydrated: true });
  },

  login: async (email, password) => {
    try {
      const res = await authApi.login(email, password);
      const { token, user } = res.data;
      localStorage.setItem('sabilearn_token', token);
      localStorage.setItem('sabilearn_user', JSON.stringify(user));
      set({ user, token, isAuthenticated: true });
      return { success: true };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      const message = err.response?.data?.message || 'Login failed. Please try again.';
      return { success: false, error: message };
    }
  },

  register: async (data) => {
    try {
      const res = await authApi.register(data);
      const { token, user } = res.data;
      localStorage.setItem('sabilearn_token', token);
      localStorage.setItem('sabilearn_user', JSON.stringify(user));
      set({ user, token, isAuthenticated: true });
      return { success: true };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string; errors?: string[] } } };
      const message = err.response?.data?.message || err.response?.data?.errors?.join(' ') || 'Registration failed. Please try again.';
      return { success: false, error: message };
    }
  },

  loginWithGoogle: async () => {
    try {
      const [{ auth, googleProvider }, { signInWithPopup }] = await loadGoogleSignIn();
      const result = await signInWithPopup(auth, googleProvider);
      const idToken = await result.user.getIdToken();
      const res = await authApi.google(idToken);
      const { token, user } = res.data;
      localStorage.setItem('sabilearn_token', token);
      localStorage.setItem('sabilearn_user', JSON.stringify(user));
      set({ user, token, isAuthenticated: true });
      return { success: true };
    } catch (error: unknown) {
      const err = error as { code?: string; response?: { data?: { message?: string } } };
      if (err.code === 'auth/popup-closed-by-user') {
        return { success: false, error: 'Sign-in popup was closed before completing.' };
      }
      const message = err.response?.data?.message || 'Google sign-in failed. Please try again.';
      return { success: false, error: message };
    }
  },

  logout: () => {
    localStorage.removeItem('sabilearn_token');
    localStorage.removeItem('sabilearn_user');
    set({ user: null, token: null, isAuthenticated: false });
  },

  fetchMe: async () => {
    const token = get().token;
    if (!token) {
      set({ isLoading: false });
      return;
    }
    // With a saved copy on screen, refresh quietly instead of blanking the page.
    set({ isLoading: !get().user });
    try {
      const res = await authApi.me();
      const user = res.data.user;
      localStorage.setItem('sabilearn_user', JSON.stringify(user));
      set({ user, isAuthenticated: true, isLoading: false });
    } catch (error) {
      // Only a rejected session logs the student out. A dropped connection must not.
      if ((error as { response?: { status?: number } }).response?.status !== 401) {
        set({ isLoading: false });
        return;
      }
      localStorage.removeItem('sabilearn_token');
      localStorage.removeItem('sabilearn_user');
      set({ user: null, token: null, isAuthenticated: false, isLoading: false });
    }
  },

  updateProfile: async (data) => {
    try {
      const res = await userApi.updateProfile(data);
      const user = res.data.data;
      localStorage.setItem('sabilearn_user', JSON.stringify(user));
      set({ user });
      return { success: true };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      const message = err.response?.data?.message || 'Profile update failed.';
      return { success: false, error: message };
    }
  },

  updateSettings: async (settings) => {
    try {
      const res = await userApi.updateSettings(settings);
      const updatedSettings = res.data.data.settings;
      const currentUser = get().user;
      if (currentUser) {
        const updatedUser = { ...currentUser, settings: updatedSettings };
        localStorage.setItem('sabilearn_user', JSON.stringify(updatedUser));
        set({ user: updatedUser });
      }
      return { success: true };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      const message = err.response?.data?.message || 'Settings update failed.';
      return { success: false, error: message };
    }
  },
}));

void api;
