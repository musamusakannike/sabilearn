'use client';

import React, { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { withRedirect } from '@/lib/redirect';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { isAuthenticated, isLoading, fetchMe, token } = useAuthStore();

  useEffect(() => {
    if (token && !isAuthenticated) {
      fetchMe();
    }
  }, [token, isAuthenticated, fetchMe]);

  const wasSignedIn = useRef(false);

  useEffect(() => {
    if (isAuthenticated) wasSignedIn.current = true;
    if (!isLoading && !isAuthenticated && !token) {
      // Bring visitors back to the page they asked for, but not someone who just logged out.
      const wanted = wasSignedIn.current ? null : window.location.pathname + window.location.search;
      router.replace(withRedirect('/auth/login', wanted));
    }
  }, [isLoading, isAuthenticated, token, router]);

  if (isLoading || (!isAuthenticated && token)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--surface-page)]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}
