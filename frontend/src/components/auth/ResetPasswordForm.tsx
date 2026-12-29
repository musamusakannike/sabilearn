'use client';

import React, { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import AuthLayout from '@/components/auth/AuthLayout';
import { DoneMessage, FormError } from '@/components/auth/AuthParts';
import { focusFirstError } from '@/components/auth/useAuthFlow';
import TextField from '@/components/form/TextField';
import { LizardHead } from '@/components/landing/art/Lizard';
import { PaperCircle } from '@/components/landing/art/Paper';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';

/* A new link pasted into the same tab only changes the hash, so load the page again for it. */
const watchHash = () => {
  const reload = () => window.location.reload();
  window.addEventListener('hashchange', reload);
  return () => window.removeEventListener('hashchange', reload);
};

/** The token after the # in the emailed link. Undefined on the server, where it cannot be seen. */
const useLinkToken = () =>
  useSyncExternalStore<string | null | undefined>(
    watchHash,
    () => new URLSearchParams(window.location.hash.slice(1)).get('token'),
    () => undefined
  );

export default function ResetPasswordForm() {
  const token = useLinkToken();
  const [done, setDone] = useState(false);

  return (
    <AuthLayout
      panelClassName="on-violet grid-paper bg-(--brand-violet) text-white"
      panel={
        <>
          <p className="max-w-[9ch] p-10 font-headline text-6xl leading-[0.95] font-extrabold tracking-[-0.035em] xl:p-14 xl:text-7xl">
            Then back to your notes
          </p>
          <div className="absolute -bottom-24 left-1/2 w-[min(38vw,62vh)] -translate-x-1/2">
            <PaperCircle fill="var(--brand-violet-100)" />
            <LizardHead nodding={done} className="absolute bottom-20 left-[6%] w-[86%]" />
          </div>
        </>
      }
    >
      {done ? (
        <>
          <DoneMessage title="Password changed">Log in with your new password. Any other device you were using has been logged out.</DoneMessage>
          <Link href="/auth/login" className="btn btn-gold mt-8 self-start">
            Log in
          </Link>
        </>
      ) : token === null ? (
        <DeadLink title="This link is not complete">Open it again from the email, or ask for a new one.</DeadLink>
      ) : (
        <NewPassword token={token} onDone={() => setDone(true)} />
      )}
    </AuthLayout>
  );
}

function DeadLink({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <DoneMessage title={title}>{children}</DoneMessage>
      <Link href="/auth/forgot-password" className="btn btn-gold mt-8 self-start">
        Send me a new link
      </Link>
    </>
  );
}

function NewPassword({ token, onDone }: { token: string | undefined; onDone: () => void }) {
  const logout = useAuthStore((state) => state.logout);
  const [password, setPassword] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [status, setStatus] = useState<'idle' | 'saving' | 'failed' | 'dead'>('idle');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) return;
    if (password.length < 8) {
      setFieldError('Use at least 8 characters.');
      return focusFirstError(event.currentTarget);
    }
    setStatus('saving');
    try {
      await authApi.resetPassword(token, password);
      // Any session saved in this browser stopped working with the old password.
      logout();
      onDone();
    } catch (error: unknown) {
      const { response } = error as { response?: { status?: number } };
      setStatus(response?.status === 400 ? 'dead' : 'failed');
    }
  };

  if (status === 'dead') {
    return <DeadLink title="This link has run out">Reset links work once and last an hour. Your password has not been changed.</DeadLink>;
  }

  return (
    <>
      <h1 className="text-5xl leading-none font-extrabold sm:text-6xl">
        Set a <span className="scrap scrap-animate">new</span> password
      </h1>
      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
        <TextField
          label="New password"
          name="password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setFieldError('');
          }}
          error={fieldError}
          disabled={status === 'saving'}
        />
        <FormError>{status === 'failed' && 'We could not save your password. Check your connection and try again.'}</FormError>
        <button type="submit" disabled={status === 'saving'} className="btn btn-gold w-full text-lg">
          {status === 'saving' ? 'Saving…' : 'Save new password'}
        </button>
      </form>
    </>
  );
}
