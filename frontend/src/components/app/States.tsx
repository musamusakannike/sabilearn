import React from 'react';
import { LizardAsleep, LizardReading } from '@/components/landing/art/Lizard';

/** Nothing here yet. Says why, and what to do about it. */
export function EmptyState({ title, children, action, art = true }: { title: string; children?: React.ReactNode; action?: React.ReactNode; art?: boolean }) {
  return (
    <div className="flex flex-col items-start gap-6 py-8 sm:flex-row sm:items-center sm:gap-10">
      {art && <LizardAsleep className="w-48 shrink-0 sm:w-64" />}
      <div>
        <h2 className="font-headline text-2xl font-bold text-(--ink-900)">{title}</h2>
        {children && <div className="mt-2 max-w-[50ch] text-(--ink-700)">{children}</div>}
        {action && <div className="mt-5">{action}</div>}
      </div>
    </div>
  );
}

export function ErrorState({ title = 'This did not load', children, onRetry }: { title?: string; children?: React.ReactNode; onRetry?: () => void }) {
  return (
    <div role="alert" className="rounded-md bg-(--surface-sunken) p-6">
      <h2 className="font-headline text-xl font-bold text-(--ink-900)">{title}</h2>
      <p className="mt-1.5 text-(--ink-700)">{children ?? 'Check your connection, then try again. Your progress is safe.'}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn btn-outline mt-5">
          Try again
        </button>
      )}
    </div>
  );
}

/** Grey block in the shape of what is loading. Still, on purpose: nothing pulses. */
export const Skeleton = ({ className = '' }: { className?: string }) => <div aria-hidden="true" className={`rounded bg-(--surface-sunken) ${className}`} />;

export function LoadingRows({ rows = 3, label = 'Loading' }: { rows?: number; label?: string }) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center gap-4 border-b py-4">
          <Skeleton className="h-16 w-24 shrink-0" />
          <div className="grid flex-1 gap-2.5">
            <Skeleton className="h-5 w-3/5" />
            <Skeleton className="h-4 w-2/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** For waits of more than a couple of seconds. */
export function Working({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div role="status" className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
      <LizardReading className="w-40 shrink-0" />
      <div>
        <p className="font-headline text-2xl font-bold text-(--ink-900)">{title}</p>
        {children && <div className="mt-2 max-w-[50ch] text-(--ink-700)">{children}</div>}
      </div>
    </div>
  );
}
