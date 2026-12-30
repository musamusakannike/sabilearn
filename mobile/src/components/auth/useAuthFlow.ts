import { useState } from 'react';
import { router } from 'expo-router';
import * as haptics from '@/lib/haptics';
import { useAuthStore } from '@/store/auth.store';

type Way = 'form' | 'google' | 'apple';
type Result = { success: boolean; error?: string };

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

/** axios reports a lost connection as "Network Error" or "timeout of 15000ms exceeded". */
function readable(error: string): string {
  if (/network|timeout/i.test(error)) return 'We could not reach SabiLearn. Check your connection, then try again.';
  if (/invalid credentials/i.test(error)) return 'That email and password do not match. Check them, or reset your password.';
  return error;
}

/** Runs one way of signing in, and opens the app when it works. Closing the Google or Apple window is not an error. */
export function useAuthFlow() {
  const { login, register, loginWithGoogle, loginWithApple } = useAuthStore();
  const [busy, setBusy] = useState<Way | null>(null);
  const [error, setError] = useState('');

  const run = async (way: Way, action: () => Promise<Result>) => {
    setError('');
    setBusy(way);
    const result = await action();
    setBusy(null);
    if (result.success) {
      haptics.success();
      router.replace('/(tabs)');
    } else if (result.error) {
      haptics.error();
      setError(readable(result.error));
    }
  };

  return {
    busy,
    error,
    login: (email: string, password: string) => run('form', () => login(email, password)),
    register: (data: Parameters<typeof register>[0]) => run('form', () => register(data)),
    google: () => run('google', loginWithGoogle),
    apple: () => run('apple', loginWithApple),
  };
}
