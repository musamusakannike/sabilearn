'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import AuthLayout from '@/components/auth/AuthLayout';
import { DoneMessage, FormError, GoogleButton, OrEmail, TermsNote } from '@/components/auth/AuthParts';
import { destinationName, focusFirstError, isEmail, useAuthFlow } from '@/components/auth/useAuthFlow';
import TextField from '@/components/form/TextField';
import { LizardHead } from '@/components/landing/art/Lizard';
import { PaperCircle } from '@/components/landing/art/Paper';
import { useRedirectParam, withRedirect } from '@/lib/redirect';

export default function LoginForm() {
  const flow = useAuthFlow();
  const redirect = useRedirectParam();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const done = flow.status === 'done';

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found: typeof errors = {};
    if (!isEmail(email)) found.email = 'Enter the email you signed up with.';
    if (!password) found.password = 'Enter your password.';
    setErrors(found);
    if (Object.keys(found).length) return focusFirstError(event.currentTarget);
    void flow.submit(() => flow.login(email.trim(), password));
  };

  return (
    <AuthLayout
      panelClassName="on-violet grid-paper bg-(--brand-violet) text-white"
      panel={
        <>
          <p className="max-w-[9ch] p-10 font-headline text-6xl leading-[0.95] font-extrabold tracking-[-0.035em] xl:p-14 xl:text-7xl">
            Pick up where you stopped
          </p>
          <div className="absolute -bottom-24 left-1/2 w-[min(38vw,62vh)] -translate-x-1/2">
            <PaperCircle fill="var(--brand-violet-100)" />
            <LizardHead nodding={done} className="absolute bottom-20 left-[6%] w-[86%]" />
          </div>
        </>
      }
    >
      {done ? (
        <DoneMessage title="You’re in">Opening {destinationName(redirect)}…</DoneMessage>
      ) : (
        <>
          <h1 className="text-5xl leading-none font-extrabold sm:text-6xl">
            Welcome <span className="scrap scrap-animate">back</span>
          </h1>
          <div className="mt-8">
            <GoogleButton onClick={flow.google} busy={flow.status === 'google'} disabled={flow.busy} />
          </div>
          <OrEmail />
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <TextField
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErrors((current) => ({ ...current, email: undefined }));
              }}
              error={errors.email}
              disabled={flow.busy}
            />
            <div>
              <TextField
                label="Password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrors((current) => ({ ...current, password: undefined }));
                }}
                error={errors.password}
                disabled={flow.busy}
              />
              <Link
                href={withRedirect('/auth/forgot-password', redirect)}
                className="mt-1 inline-flex min-h-11 items-center font-medium underline underline-offset-4"
              >
                Forgot your password?
              </Link>
            </div>
            <FormError>{flow.error}</FormError>
            <button type="submit" disabled={flow.busy} className="btn btn-gold w-full text-lg">
              {flow.status === 'form' ? 'Logging in…' : 'Log in'}
            </button>
            <TermsNote action="logging in" />
          </form>
          <p className="mt-8 border-t pt-5 text-lg">
            New here?{' '}
            <Link href={withRedirect('/auth/register', redirect)} className="text-link inline-block py-2">
              Create a free account
            </Link>
          </p>
        </>
      )}
    </AuthLayout>
  );
}
