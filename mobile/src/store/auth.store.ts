import { create } from 'zustand';
import { Platform } from 'react-native';
import { getAuth, signInWithCredential, signOut, GoogleAuthProvider, AppleAuthProvider } from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import api, { setOnUnauthorizedCallback, userApi } from '@/lib/api';
import { getToken, saveToken, deleteToken } from '@/lib/secureStorage';
import { User, IUserSettings } from '@/lib/types';
import { useOnboardingStore } from './onboarding.store';
import { resetPurchasesUser } from '@/lib/iap';
import {
  cacheUserProfile,
  getCachedUserProfile,
  clearCachedUserProfile,
} from '@/lib/offlineSync';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: { firstName: string; lastName: string; email: string; password: string; level: string }) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  loginWithApple: () => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  deleteAccount: () => Promise<{ success: boolean; error?: string }>;
  fetchMe: () => Promise<void>;
  uploadAvatar: (formData: FormData) => Promise<{ success: boolean; avatar?: string; error?: string }>;
  updateProfile: (data: Partial<User>) => Promise<{ success: boolean; error?: string }>;
  updateSettings: (data: Partial<IUserSettings>) => Promise<{ success: boolean; error?: string }>;
  initialize: () => Promise<void>;
}

export const DEFAULT_SETTINGS: IUserSettings = {
  emailNotifications: true,
  pushNotifications: false,
  weeklyProgress: true,
  language: 'en',
  studyReminders: false,
  streakAlerts: true,
  reminderHour: 19,
  reminderMinute: 0,
  timezoneOffset: 0,
};

/**
 * Sends the reminder choice made during onboarding, once. After that the setting belongs
 * to the student: signing in again must not undo what they picked in Settings.
 */
async function applyReminderChoice(updateSettings: AuthState['updateSettings'], isNewAccount = false) {
  const { reminderChoice, clearReminderChoice } = useOnboardingStore.getState();
  // Someone who made an account without being asked has not agreed to reminders.
  if (!reminderChoice && !isNewAccount) return;
  const on = reminderChoice?.on ?? false;
  const result = await updateSettings({
    studyReminders: on,
    pushNotifications: on,
    ...(reminderChoice?.on ? { reminderHour: reminderChoice.hour, reminderMinute: reminderChoice.minute } : {}),
  });
  if (result.success) await clearReminderChoice();
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  isInitialized: false,

  initialize: async () => {
    try {
      const token = await getToken();
      if (token) {
        // Hydrate from offline cache first so app can open immediately without internet
        const cachedUser = await getCachedUserProfile();
        if (cachedUser) {
          set({ user: cachedUser, isAuthenticated: true });
        }
        await get().fetchMe();
      }
    } catch {
      await deleteToken();
    } finally {
      set({ isInitialized: true });
    }
  },

  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        await saveToken(res.data.token);
        if (res.data.user) {
          set({ user: res.data.user, isAuthenticated: true });
          void cacheUserProfile(res.data.user);
        } else {
          await get().fetchMe();
        }
        await applyReminderChoice(get().updateSettings);
        set({ isLoading: false });
        return { success: true };
      }
      set({ isLoading: false });
      return { success: false, error: res.data.message || 'Login failed.' };
    } catch (err: any) {
      set({ isLoading: false });
      return { success: false, error: err.response?.data?.message || err.message || 'Login failed. Please try again.' };
    }
  },

  register: async (data) => {
    set({ isLoading: true });
    try {
      const res = await api.post('/auth/register', data);
      if (res.data.success) {
        await saveToken(res.data.token);
        if (res.data.user) {
          set({ user: res.data.user, isAuthenticated: true });
          void cacheUserProfile(res.data.user);
        } else {
          await get().fetchMe();
        }
        await applyReminderChoice(get().updateSettings, true);
        set({ isLoading: false });
        return { success: true };
      }
      set({ isLoading: false });
      return { success: false, error: res.data.message || 'Registration failed.' };
    } catch (err: any) {
      set({ isLoading: false });
      return { success: false, error: err.response?.data?.message || err.message || 'Registration failed. Please try again.' };
    }
  },

  loginWithGoogle: async () => {
    set({ isLoading: true });
    try {
      let firebaseIdToken: string | undefined;
      if (Platform.OS === 'web') {
        const { googleSignInWeb } = await import('@/lib/googleWeb');
        firebaseIdToken = await googleSignInWeb();
      } else {
        await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
        const signInResult = await GoogleSignin.signIn();
        if (signInResult.type === 'cancelled') {
          set({ isLoading: false });
          return { success: false };
        }
        const idToken = signInResult.data?.idToken || (signInResult as any).idToken;
        if (!idToken) {
          set({ isLoading: false });
          return { success: false, error: 'Google sign-in failed. No ID token received.' };
        }
        const googleCredential = GoogleAuthProvider.credential(idToken);
        const authInstance = getAuth();
        await signInWithCredential(authInstance, googleCredential);
        firebaseIdToken = await authInstance.currentUser?.getIdToken();
      }
      if (!firebaseIdToken) {
        set({ isLoading: false });
        return { success: false, error: 'Failed to get Firebase token.' };
      }
      const res = await api.post('/auth/google', { idToken: firebaseIdToken });
      if (res.data.success) {
        await saveToken(res.data.token);
        if (res.data.user) {
          set({ user: res.data.user, isAuthenticated: true });
          void cacheUserProfile(res.data.user);
        } else {
          await get().fetchMe();
        }
        await applyReminderChoice(get().updateSettings);
        set({ isLoading: false });
        return { success: true };
      }
      set({ isLoading: false });
      return { success: false, error: res.data.message || 'Google login failed.' };
    } catch (err: any) {
      set({ isLoading: false });
      return { success: false, error: err.response?.data?.message || err.message || 'Google login failed. Please try again.' };
    }
  },

  loginWithApple: async () => {
    set({ isLoading: true });
    try {
      const nonce = Math.random().toString(36).substring(2, 10) + Math.random().toString(36).substring(2, 10);
      const hashedNonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, nonce);
      const appleAuthRequestResponse = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        ],
        nonce: hashedNonce,
      });
      const { identityToken } = appleAuthRequestResponse;
      if (!identityToken) {
        set({ isLoading: false });
        return { success: false, error: 'Apple sign-in failed. No identity token received.' };
      }
      const appleCredential = AppleAuthProvider.credential(identityToken, nonce);
      const authInstance = getAuth();
      await signInWithCredential(authInstance, appleCredential);
      const firebaseIdToken = await authInstance.currentUser?.getIdToken();
      if (!firebaseIdToken) {
        set({ isLoading: false });
        return { success: false, error: 'Failed to get Firebase token.' };
      }
      const res = await api.post('/auth/apple', { idToken: firebaseIdToken });
      if (res.data.success) {
        await saveToken(res.data.token);
        if (res.data.user) {
          set({ user: res.data.user, isAuthenticated: true });
          void cacheUserProfile(res.data.user);
        } else {
          await get().fetchMe();
        }
        await applyReminderChoice(get().updateSettings);
        set({ isLoading: false });
        return { success: true };
      }
      set({ isLoading: false });
      return { success: false, error: res.data.message || 'Apple login failed.' };
    } catch (err: any) {
      set({ isLoading: false });
      if (err.code === 'ERR_REQUEST_CANCELED' || err.code === '1001' || err.message?.includes('canceled') || err.message?.includes('cancelled')) {
        return { success: false };
      }
      return { success: false, error: err.response?.data?.message || err.message || 'Apple login failed. Please try again.' };
    }
  },

  logout: async () => {
    try {
      await deleteToken();
      await clearCachedUserProfile();
      if (Platform.OS !== 'web') {
        try {
          const authInstance = getAuth();
          if (authInstance.currentUser) {
            await signOut(authInstance);
          }
        } catch {
          // Firebase sign-out may fail if not signed in via Firebase
        }
        try {
          await GoogleSignin.signOut();
          try {
            await GoogleSignin.revokeAccess();
          } catch {
            // Ignore revoke failure
          }
        } catch {
          // Google sign-out may fail if not initialized/signed in
        }
      }
    } finally {
      await resetPurchasesUser();
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  deleteAccount: async () => {
    set({ isLoading: true });
    try {
      const res = await api.delete('/users/me');
      if (res.data.success) {
        await deleteToken();
        await clearCachedUserProfile();
        if (Platform.OS !== 'web') {
          try {
            const authInstance = getAuth();
            if (authInstance.currentUser) {
              await signOut(authInstance);
            }
          } catch {}
          try {
            await GoogleSignin.signOut();
            try {
              await GoogleSignin.revokeAccess();
            } catch {}
          } catch {}
        }
        set({ user: null, isAuthenticated: false, isLoading: false });
        return { success: true };
      }
      set({ isLoading: false });
      return { success: false, error: res.data.message || 'Failed to delete account.' };
    } catch (err: any) {
      set({ isLoading: false });
      return { success: false, error: err.response?.data?.message || err.message || 'Failed to delete account.' };
    }
  },

  uploadAvatar: async (formData: FormData) => {
    try {
      const res = await userApi.uploadAvatar(formData);
      if (res.data.success) {
        const newAvatar = res.data.data?.avatar || res.data.data?.user?.avatar;
        const currentUser = get().user;
        const updatedUser = currentUser
          ? {
              ...currentUser,
              ...(res.data.data?.user || {}),
              avatar: newAvatar || currentUser.avatar,
            }
          : res.data.data?.user || null;

        set({ user: updatedUser });
        if (updatedUser) void cacheUserProfile(updatedUser);
        return { success: true, avatar: newAvatar };
      }
      return { success: false, error: res.data.message || 'Failed to upload photo.' };
    } catch (err: any) {
      return {
        success: false,
        error: err.response?.data?.message || err.message || 'Failed to upload photo. Please try again.',
      };
    }
  },

  fetchMe: async () => {
    try {
      const res = await api.get('/auth/me');
      if (res.data.success) {
        set({ user: res.data.user, isAuthenticated: true });
        void cacheUserProfile(res.data.user);
      }
    } catch (err: any) {
      // Only clear token if server explicitly returned 401 unauthorized
      if (err?.response?.status === 401) {
        await deleteToken();
        await clearCachedUserProfile();
        set({ user: null, isAuthenticated: false });
      } else {
        // Offline or server temporarily unreachable: keep existing user or fallback to cache
        if (!get().user) {
          const cached = await getCachedUserProfile();
          if (cached) {
            set({ user: cached, isAuthenticated: true });
          }
        }
      }
    }
  },

  updateProfile: async (data) => {
    try {
      const res = await api.put('/users/me', data);
      if (res.data.success) {
        set({ user: res.data.data });
        void cacheUserProfile(res.data.data);
        return { success: true };
      }
      return { success: false, error: res.data.message || 'Failed to update profile.' };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.message || 'Failed to update profile.' };
    }
  },

  updateSettings: async (data) => {
    const previous = get().user;
    if (!previous) return { success: false, error: 'Not signed in.' };

    const merged = { ...DEFAULT_SETTINGS, ...previous.settings, ...data };
    const optimisticUser = { ...previous, settings: merged };
    set({ user: optimisticUser });
    void cacheUserProfile(optimisticUser);

    try {
      const res = await api.put('/users/me/settings', data);
      if (res.data.success) {
        const updatedUser = {
          ...get().user!,
          settings: { ...merged, ...(res.data.data?.settings || {}) },
        };
        set({ user: updatedUser });
        void cacheUserProfile(updatedUser);
        return { success: true };
      }
      set({ user: previous });
      void cacheUserProfile(previous);
      return { success: false, error: res.data.message || 'Failed to update settings.' };
    } catch (err: any) {
      set({ user: previous });
      void cacheUserProfile(previous);
      return { success: false, error: err.response?.data?.message || 'Failed to update settings.' };
    }
  },
}));

setOnUnauthorizedCallback(async () => {
  await useAuthStore.getState().logout();
});
