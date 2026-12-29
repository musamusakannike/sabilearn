'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import PublicShell, { PublicTitle } from '@/components/ui/PublicShell';

export default function RootError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('Root application error:', error);
  }, [error]);

  return (
    <PublicShell>
      <PublicTitle>This page broke</PublicTitle>
      <p className="mt-5 max-w-[50ch] text-lg">It is our fault, not yours. Try again. If it keeps happening, email info@sabilearn.online{error.digest ? ` and mention ${error.digest}` : ''}.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" onClick={reset} className="btn btn-gold">
          Try again
        </button>
        <Link href="/" className="btn btn-outline">
          Go to the homepage
        </Link>
      </div>
    </PublicShell>
  );
}
