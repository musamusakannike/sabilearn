'use client';

import React, { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { withRedirect } from '@/lib/redirect';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { isAuthenticated, isLoading, hydrated } = useAuthStore();
  const wasSignedIn = useRef(false);

  useEffect(() => {
    if (isAuthenticated) wasSignedIn.current = true;
    if (hydrated && !isLoading && !isAuthenticated) {
      // Bring visitors back to the page they asked for, but not someone who just logged out.
      const wanted = wasSignedIn.current ? null : window.location.pathname + window.location.search;
      router.replace(withRedirect('/auth/login', wanted));
    }
  }, [hydrated, isLoading, isAuthenticated, router]);

  if (!hydrated || isLoading) {
    return (
      <div role="status" className="grid min-h-dvh place-items-center bg-(--surface-page) font-text text-(--ink-700)">
        Opening SabiLearn
      </div>
    );
  }

  return isAuthenticated ? <>{children}</> : null;
}
