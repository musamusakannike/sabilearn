import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

interface PageProps {
  title: React.ReactNode;
  intro?: React.ReactNode;
  back?: { href: string; label: string };
  action?: React.ReactNode;
  children: React.ReactNode;
  /** Narrow pages hold forms and long text. */
  narrow?: boolean;
}

/** Standard frame for a signed-in screen: one heading, one action, then the content. */
export default function Page({ title, intro, back, action, children, narrow }: PageProps) {
  return (
    <div className={`mx-auto w-full pt-6 pb-16 lg:pt-10 ${narrow ? 'max-w-3xl' : 'max-w-6xl'}`}>
      {back && <BackLink {...back} />}
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div className="min-w-0">
          <h1 className="font-headline text-[clamp(2rem,5vw,2.75rem)] leading-[1.05] font-extrabold tracking-[-0.035em] text-(--ink-900)">{title}</h1>
          {intro && <p className="mt-3 max-w-[60ch] text-lg text-(--ink-700)">{intro}</p>}
        </div>
        {action}
      </div>
      <div className="mt-8">{children}</div>
    </div>
  );
}

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="mb-3 -ml-1 inline-flex min-h-11 items-center gap-2 px-1 font-medium text-(--ink-700) hover:text-(--ink-900) hover:underline">
      <ArrowLeft className="size-4" aria-hidden />
      {label}
    </Link>
  );
}
