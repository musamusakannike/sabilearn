import React from 'react';
import Link from 'next/link';
import Wordmark from '@/components/ui/Wordmark';

interface AuthLayoutProps {
  children: React.ReactNode;
  /** Artwork beside the form on wide screens. Never holds anything needed to finish the task. */
  panel: React.ReactNode;
  panelClassName: string;
}

export default function AuthLayout({ children, panel, panelClassName }: AuthLayoutProps) {
  return (
    <div className="redesign grid min-h-dvh bg-(--surface-page) text-(--ink-900) lg:grid-cols-12">
      <div className="flex flex-col px-5 pb-12 sm:px-8 lg:col-span-7 xl:px-16">
        <header className="flex min-h-20 items-center">
          <Link href="/" aria-label="SabiLearn home" className="inline-flex min-h-11 items-center text-2xl">
            <Wordmark />
          </Link>
        </header>
        <main className="mx-auto flex w-full max-w-[460px] flex-1 flex-col pt-6 sm:justify-center sm:pt-0">{children}</main>
      </div>
      <aside className={`sticky top-0 hidden h-dvh overflow-hidden lg:col-span-5 lg:block ${panelClassName}`}>{panel}</aside>
    </div>
  );
}
