import React from 'react';
import Link from 'next/link';
import Wordmark from '@/components/ui/Wordmark';

const study = [
  { label: 'Ready-made quizzes', href: '/public-quizzes' },
  { label: 'Courses', href: '/courses' },
  { label: 'Request a course', href: '/request-course' },
  { label: 'Blog', href: '/blog' },
];

const legal = [
  { label: 'Contact', href: 'mailto:info@sabilearn.online' },
  { label: 'Terms', href: '/terms' },
  { label: 'Privacy', href: '/privacy' },
  { label: 'Delete account', href: '/delete-account' },
];

export default function Footer() {
  return (
    <footer className="redesign on-ink overflow-hidden bg-(--ink-900) text-white">
      <div className="mx-auto max-w-[1360px] px-5 pt-16 sm:px-8 lg:pt-20">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between">
          <p className="max-w-[12ch] font-headline text-3xl leading-tight font-bold tracking-tight">Learn a skill. Sabi it for life.</p>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-16 gap-y-8">
            <ul>
              {study.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="inline-flex min-h-11 items-center text-lg font-medium hover:text-(--brand-gold)">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <ul>
              {legal.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="inline-flex min-h-11 items-center text-(--ink-300) hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <p className="mt-12 text-sm text-(--ink-300)">
          &copy; {new Date().getFullYear()} SabiLearn. Made in Nigeria by{' '}
          <a
            href="https://www.codiac.online"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block py-2 text-white underline underline-offset-4 hover:text-(--brand-gold)"
          >
            Codiac
          </a>
        </p>
      </div>
      <div className="mt-4 overflow-hidden px-3" aria-hidden="true">
        <div data-wordmark className="-mb-[0.14em] text-center text-[21.5vw] leading-[0.86]">
          <Wordmark dark />
        </div>
      </div>
    </footer>
  );
}
