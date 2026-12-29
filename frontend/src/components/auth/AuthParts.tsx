'use client';

import React, { useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { loadGoogleSignIn } from '@/store/auth.store';

export function FormError({ children }: { children?: React.ReactNode }) {
  // Always in the page, so screen readers announce the text when it arrives.
  return (
    <div role="alert">
      {children && <p className="rounded bg-(--danger-100) p-4 leading-snug font-medium text-(--danger-text)">{children}</p>}
    </div>
  );
}

export function GoogleButton({ onClick, busy, disabled }: { onClick: () => void; busy: boolean; disabled: boolean }) {
  useEffect(() => {
    // If this fails, the click tries again and shows the error.
    loadGoogleSignIn().catch(() => {});
  }, []);

  return (
    <button type="button" onClick={onClick} disabled={disabled} className="btn btn-outline w-full gap-3">
      <Image src="/google.png" alt="" width={20} height={20} loading="eager" className="size-5" />
      {busy ? 'Waiting for Google…' : 'Continue with Google'}
    </button>
  );
}

export function OrEmail() {
  return (
    <div className="my-6 flex items-center gap-4 text-(--ink-700)">
      <span className="flex-1 border-t" />
      or use your email
      <span className="flex-1 border-t" />
    </div>
  );
}

export function TermsNote({ action }: { action: string }) {
  return (
    <p className="text-sm leading-relaxed text-(--ink-700)">
      By {action} you agree to our{' '}
      <Link href="/terms" className="text-(--ink-900) underline underline-offset-3">
        terms
      </Link>{' '}
      and{' '}
      <Link href="/privacy" className="text-(--ink-900) underline underline-offset-3">
        privacy policy
      </Link>
      .
    </p>
  );
}

/** Replaces the form once it has worked. */
export function DoneMessage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div role="status">
      <h1 className="text-5xl leading-none font-extrabold sm:text-6xl">{title}</h1>
      <p className="mt-5 text-lg leading-relaxed text-(--ink-700)">{children}</p>
    </div>
  );
}
