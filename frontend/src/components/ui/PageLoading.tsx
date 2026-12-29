import React from 'react';
import { Skeleton } from '@/components/app/States';
import PublicShell from './PublicShell';

/** Shown while a public list loads. Kept off the home page, whose HTML must arrive complete. */
export default function PageLoading() {
  return (
    <PublicShell>
      <div role="status">
        <span className="sr-only">Loading</span>
        <Skeleton className="h-14 w-3/5 max-w-xl" />
        <Skeleton className="mt-6 h-6 w-4/5 max-w-2xl" />
        <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <Skeleton key={item} className="aspect-[16/10]" />
          ))}
        </div>
      </div>
    </PublicShell>
  );
}
