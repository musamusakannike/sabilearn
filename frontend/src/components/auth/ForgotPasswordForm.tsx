'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import AuthLayout from '@/components/auth/AuthLayout';
import { DoneMessage, FormError } from '@/components/auth/AuthParts';
import { focusFirstError, isEmail } from '@/components/auth/useAuthFlow';
import TextField from '@/components/form/TextField';
import { LizardAsleep } from '@/components/landing/art/Lizard';
import { authApi } from '@/lib/api';
import { useRedirectParam, withRedirect } from '@/lib/redirect';

const SUPPORT_EMAIL = 'info@sabilearn.online';

export default function ForgotPasswordForm() {
  const redirect = useRedirectParam();
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const loginHref = withRedirect('/auth/login', redirect);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isEmail(email)) {
      setEmailError('Enter the email you signed up with.');
      return focusFirstError(event.currentTarget);
    }
    setEmailError('');
    setStatus('sending');
    try {
      await authApi.forgotPassword(email.trim());
      setStatus('sent');
    } catch {
      setStatus('failed');
    }
  };

  return (
    <AuthLayout
      panelClassName="grid-paper bg-(--brand-violet-100)"
      panel={
        <>
          <p className="max-w-[8ch] p-10 font-headline text-6xl leading-[0.95] font-extrabold tracking-[-0.035em] xl:p-14 xl:text-7xl">
            Too many things to remember
          </p>
          <LizardAsleep className="absolute -right-6 -bottom-2 w-[105%] max-w-none" />
        </>
      }
    >
      {status === 'sent' ? (
        <>
          <DoneMessage title="Check your email">
            If <strong className="break-all text-(--ink-900)">{email.trim()}</strong> has an account, a reset link is on its way. It lasts one
            hour. Look in spam if you do not see it.
          </DoneMessage>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
            <Link href={loginHref} className="btn btn-gold">
              Back to log in
            </Link>
            <button type="button" onClick={() => setStatus('idle')} className="text-link min-h-11">
              Use a different email
            </button>
          </div>
        </>
      ) : (
        <>
          <h1 className="text-5xl leading-none font-extrabold sm:text-6xl">
            Reset your <span className="scrap scrap-animate">password</span>
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-(--ink-700)">Enter your email and we will send you a link to set a new one.</p>
          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
            <FormError>
              {status === 'failed' && (
                <>
                  We could not send the link. Try again, or write to{' '}
                  <a href={`mailto:${SUPPORT_EMAIL}`} className="underline underline-offset-3">
                    {SUPPORT_EMAIL}
                  </a>{' '}
                  and we will help you get back in.
                </>
              )}
            </FormError>
            <TextField
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setEmailError('');
              }}
              error={emailError}
              disabled={status === 'sending'}
            />
            <button type="submit" disabled={status === 'sending'} className="btn btn-gold w-full text-lg">
              {status === 'sending' ? 'Sending…' : 'Send the link'}
            </button>
          </form>
          <p className="mt-8 border-t pt-5 text-lg">
            Remembered it?{' '}
            <Link href={loginHref} className="text-link inline-block py-2">
              Log in
            </Link>
          </p>
        </>
      )}
    </AuthLayout>
  );
}
