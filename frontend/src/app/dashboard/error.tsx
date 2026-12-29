'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import Page from '@/components/app/Page';

export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('Dashboard error:', error);
  }, [error]);

  return (
    <Page narrow title="Something broke on this page" intro="It is our fault, not yours. Your progress is saved.">
      <div className="flex flex-wrap items-center gap-6">
        <button type="button" onClick={reset} className="btn btn-gold">
          Try again
        </button>
        <Link href="/dashboard" className="text-link text-(--ink-900)">
          Go to Home
        </Link>
      </div>
      {error.digest && (
        <p className="mt-8 text-sm">
          If it keeps happening, email info@sabilearn.online and mention code <code>{error.digest}</code>.
        </p>
      )}
    </Page>
  );
}
