'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { getRedirectFromLocation } from '@/lib/redirect';

type Result = { success: boolean; error?: string };

/** What logging in and signing up share: one request at a time, one error, then on to where the person was going. */
export function useAuthFlow() {
  const router = useRouter();
  const { login, register, loginWithGoogle } = useAuthStore();
  const [status, setStatus] = useState<'idle' | 'form' | 'google' | 'done'>('idle');
  const [error, setError] = useState('');

  const run = async (kind: 'form' | 'google', action: () => Promise<Result>) => {
    setError('');
    setStatus(kind);
    const result = await action();
    if (!result.success) {
      setError(result.error || 'Something went wrong. Please try again.');
      setStatus('idle');
      return;
    }
    setStatus('done');
    setTimeout(() => router.push(getRedirectFromLocation()), 900);
  };

  return {
    status,
    error,
    busy: status !== 'idle',
    submit: (action: () => Promise<Result>) => run('form', action),
    google: () => run('google', loginWithGoogle),
    login,
    register,
  };
}

/** Names the place a redirect leads to, so the screen can say what comes next. */
export function destinationName(redirect: string | null): string {
  if (redirect?.startsWith('/dashboard/ai/quiz')) return 'the quiz maker';
  if (redirect?.startsWith('/dashboard/subscribe')) return 'all-access';
  if (redirect?.startsWith('/dashboard/courses/')) return 'your course';
  if (redirect && !/^\/dashboard\/?$/.test(redirect)) return 'the page you wanted';
  return 'your dashboard';
}

/** Moves focus to the first field with an error once React has drawn it. */
export function focusFirstError(form: HTMLFormElement) {
  requestAnimationFrame(() => {
    form.querySelector<HTMLElement>('[aria-invalid="true"], fieldset[aria-describedby] input')?.focus();
  });
}

export const isEmail = (value: string) => /^\S+@\S+\.\S+$/.test(value.trim());
