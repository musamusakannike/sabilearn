import React from 'react';
import Link from 'next/link';
import StudioPanel from './StudioPanel';
import { LizardReading } from './art/Lizard';
import { PaperCircle, Pencil, Scribble } from './art/Paper';
import { START_WITH_NOTES } from './links';

export default function Hero() {
  return (
    <section>
      <div className="mx-auto max-w-[1360px] px-5 pt-8 pb-14 sm:px-8 lg:pt-14 lg:pb-20">
        <h1 className="text-[clamp(2.75rem,8.6vw,7.75rem)] leading-[0.95] font-extrabold text-(--ink-900)">
          Turn your lecture notes into{' '}
          <span className="whitespace-nowrap max-[420px]:whitespace-normal">
            <span className="scrap scrap-animate">practice</span>{' '}
            <span className="scrap scrap-animate">questions</span>
          </span>
        </h1>
        <div className="mt-8 grid gap-8 lg:mt-12 lg:grid-cols-12 lg:items-end">
          <p className="max-w-[54ch] text-lg leading-relaxed text-(--ink-700) lg:col-span-7 lg:text-xl">
            Add a PDF, your lecturer’s slides or photos of your notebook. SabiLearn reads them and makes a timed quiz
            or a short course you can study from, in English or Pidgin.
          </p>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-4 lg:col-span-5 lg:justify-end">
            <Link prefetch={false} href={START_WITH_NOTES} className="btn btn-gold text-lg">
              Start with your notes
            </Link>
            <Link href="/public-quizzes" className="text-link inline-flex min-h-11 items-center text-(--ink-900)">
              Try a free quiz first
            </Link>
          </div>
        </div>
      </div>

      <div data-stage className="on-violet grid-paper relative h-[760px] overflow-hidden bg-(--brand-violet) sm:h-[930px] lg:h-[760px]">
        <div data-depth="-0.10" className="absolute -right-12 -bottom-28 w-[330px] sm:-right-10 sm:w-[460px] lg:-right-20 lg:-bottom-24 lg:w-[600px] 2xl:right-[2%]">
          <PaperCircle fill="var(--brand-violet-100)" />
        </div>
        <div data-depth="0.22" className="absolute -top-48 -left-6 hidden w-[190px] md:block lg:left-[3%] lg:w-[220px]">
          <Pencil className="rotate-[24deg]" />
        </div>
        <Scribble className="absolute bottom-20 left-[4%] hidden w-44 text-(--ink-900) lg:block" />
        <div data-depth="0.08" className="absolute inset-x-4 top-12 mx-auto max-w-[760px] sm:inset-x-10 lg:top-20">
          <StudioPanel />
        </div>
        <div data-depth="-0.05" className="absolute right-4 -bottom-3 w-[210px] sm:right-10 sm:w-[290px] lg:right-0 lg:-bottom-5 lg:w-[400px] 2xl:right-[6%]">
          <LizardReading />
        </div>
      </div>
    </section>
  );
}
