'use client';

import React, { useEffect } from 'react';
import './globals.css';

/** Replaces the whole page, layout included, so it cannot rely on anything the layout loads. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('Critical global error:', error);
  }, [error]);

  return (
    <html lang="en">
      <body className="redesign grid min-h-dvh place-items-center bg-(--surface-page) p-6 text-(--ink-700)">
        <main className="max-w-xl">
          <title>SabiLearn did not load</title>
          <h1 className="text-4xl leading-tight font-extrabold text-(--ink-900) sm:text-5xl">SabiLearn did not load</h1>
          <p className="mt-4 text-lg">Try again. If it keeps happening, email info@sabilearn.online{error.digest ? ` and mention ${error.digest}` : ''}.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button type="button" onClick={reset} className="btn btn-gold">
              Try again
            </button>
            <button type="button" onClick={() => window.location.assign('/')} className="btn btn-outline">
              Go to the homepage
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
