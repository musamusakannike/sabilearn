import React from 'react';
import Link from 'next/link';
import { LizardAsleep } from './art/Lizard';
import { APP_STORE_URL, PLAY_STORE_URL, START_WITH_NOTES } from './links';

export default function Closing() {
  return (
    <section className="on-gold overflow-hidden bg-(--brand-gold) text-(--ink-900)">
      <div className="mx-auto max-w-[1360px] px-5 pt-20 sm:px-8 lg:pt-28">
        <h2 className="max-w-5xl text-5xl leading-[0.95] font-extrabold sm:text-6xl lg:text-8xl">Read less the night before</h2>
        <div className="mt-8 flex flex-col gap-8 lg:mt-10 lg:flex-row lg:items-center lg:justify-between">
          <Link prefetch={false} href={START_WITH_NOTES} className="btn btn-ink self-start text-lg">
            Start with your notes
          </Link>
          <p className="text-lg">
            Also on{' '}
            <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" className="text-link inline-block py-2">
              iPhone
            </a>{' '}
            and{' '}
            <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" className="text-link inline-block py-2">
              Android
            </a>
          </p>
        </div>
        <LizardAsleep className="mt-10 -mb-8 ml-auto w-full max-w-[880px] lg:-mt-6" />
      </div>
    </section>
  );
}
