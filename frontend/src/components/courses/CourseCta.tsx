'use client';

import React from 'react';
import Link from 'next/link';
import { useIsClient, withRedirect } from '@/lib/redirect';
import { useAuthStore } from '@/store/auth.store';

/** Changes with sign-in state, which only the browser knows, so the page itself stays static for everyone. */
export default function CourseCta({ courseId, slug, isFree }: { courseId: string; slug: string; isFree: boolean }) {
  const signedIn = useAuthStore((state) => Boolean(state.isAuthenticated || state.token));
  const mounted = useIsClient();
  const back = `/courses/${slug}`;

  if (mounted && signedIn) {
    return (
      <Link href={`/dashboard/courses/${courseId}`} className="btn btn-gold max-sm:w-full">
        Open this course
      </Link>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <Link prefetch={false} href={withRedirect('/auth/register', back)} className="btn btn-gold max-sm:w-full">
        {isFree ? 'Start free' : 'Sign up to buy'}
      </Link>
      <Link prefetch={false} href={withRedirect('/auth/login', back)} className="text-link inline-flex min-h-11 items-center">
        I have an account
      </Link>
    </div>
  );
}
