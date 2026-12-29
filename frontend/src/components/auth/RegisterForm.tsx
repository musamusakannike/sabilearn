'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import AuthLayout from '@/components/auth/AuthLayout';
import { DoneMessage, FormError, GoogleButton, OrEmail, TermsNote } from '@/components/auth/AuthParts';
import { destinationName, focusFirstError, isEmail, useAuthFlow } from '@/components/auth/useAuthFlow';
import SegmentedChoice from '@/components/form/SegmentedChoice';
import TextField from '@/components/form/TextField';
import { LizardReading } from '@/components/landing/art/Lizard';
import { PaperCircle } from '@/components/landing/art/Paper';
import { useRedirectParam, withRedirect } from '@/lib/redirect';

type Level = 'beginner' | 'intermediate' | 'advanced';

const LEVELS: Array<{ value: Level; label: string }> = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

/* Limits come from FREE_PLAN in server/src/middlewares/courseQuota.middleware.ts. */
const FREE_ACCOUNT = ['2 quizzes or courses from your notes each month', 'Up to 20 pages of notes at a time', 'Every free course, with your progress saved'];

type Field = 'firstName' | 'lastName' | 'email' | 'password' | 'level';

export default function RegisterForm() {
  const flow = useAuthFlow();
  const redirect = useRedirectParam();
  const [values, setValues] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [level, setLevel] = useState<Level | ''>('');
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});

  const bind = (name: keyof typeof values) => ({
    name,
    value: values[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      const { value } = e.target;
      setValues((v) => ({ ...v, [name]: value }));
      setErrors((current) => ({ ...current, [name]: undefined }));
    },
    error: errors[name],
    disabled: flow.busy,
  });

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found: typeof errors = {};
    if (!values.firstName.trim()) found.firstName = 'Enter your first name.';
    if (!values.lastName.trim()) found.lastName = 'Enter your last name.';
    if (!isEmail(values.email)) found.email = 'Enter a full email address, like name@gmail.com.';
    if (values.password.length < 8) found.password = 'Use at least 8 characters.';
    if (!level) found.level = 'Choose one. You can change it later.';
    setErrors(found);
    if (Object.keys(found).length) return focusFirstError(event.currentTarget);
    void flow.submit(() =>
      flow.register({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        password: values.password,
        level,
      })
    );
  };

  return (
    <AuthLayout
      panelClassName="on-gold bg-(--brand-gold)"
      panel={
        <>
          <div className="relative z-10 p-10 xl:p-14">
            <p className="font-headline text-4xl leading-none font-extrabold tracking-[-0.035em] xl:text-5xl">What a free account gets you</p>
            <ul className="mt-7 border-t-2 [--rule:var(--ink-900)]">
              {FREE_ACCOUNT.map((item) => (
                <li key={item} className="border-b py-3.5 text-lg leading-snug font-medium">
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="absolute -right-10 -bottom-20 w-[min(34vw,52vh)]">
            <PaperCircle fill="var(--surface-page)" />
            <LizardReading className="absolute bottom-16 left-0 w-[88%]" />
          </div>
        </>
      }
    >
      {flow.status === 'done' ? (
        <DoneMessage title="Account made">Opening {destinationName(redirect)}…</DoneMessage>
      ) : (
        <>
          <h1 className="text-5xl leading-none font-extrabold sm:text-6xl">
            Create a <span className="scrap scrap-animate">free</span> account
          </h1>
          <p className="mt-4 text-lg text-(--ink-700)">
            No card needed.{redirect ? ` Next stop: ${destinationName(redirect)}.` : ''}
          </p>
          <div className="mt-7">
            <GoogleButton onClick={flow.google} busy={flow.status === 'google'} disabled={flow.busy} />
          </div>
          <OrEmail />
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
              <TextField label="First name" autoComplete="given-name" {...bind('firstName')} />
              <TextField label="Last name" autoComplete="family-name" {...bind('lastName')} />
            </div>
            <TextField label="Email" type="email" autoComplete="email" {...bind('email')} />
            <TextField label="Password" type="password" autoComplete="new-password" hint="At least 8 characters" {...bind('password')} />
            <SegmentedChoice
              label="How would you rate yourself?"
              name="level"
              choices={LEVELS}
              value={level}
              onChange={(next) => {
                setLevel(next);
                setErrors((current) => ({ ...current, level: undefined }));
              }}
              error={errors.level}
              disabled={flow.busy}
            />
            <FormError>{flow.error}</FormError>
            <button type="submit" disabled={flow.busy} className="btn btn-gold w-full text-lg">
              {flow.status === 'form' ? 'Creating your account…' : 'Create my account'}
            </button>
            <TermsNote action="signing up" />
          </form>
          <p className="mt-8 border-t pt-5 text-lg">
            Already have one?{' '}
            <Link href={withRedirect('/auth/login', redirect)} className="text-link inline-block py-2">
              Log in
            </Link>
          </p>
        </>
      )}
    </AuthLayout>
  );
}
