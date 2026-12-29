import React from 'react';
import Link from 'next/link';

export interface QuizCover {
  slug: string;
  code: string;
  title: string;
  level: number;
  questions: number;
  topics: number;
}

/* Exercise-book covers: each one its own size, color and tilt. */
const LOOKS = [
  'lg:col-span-5 lg:row-span-2 bg-(--brand-violet) text-white lg:-rotate-1',
  'lg:col-span-7 bg-(--ink-900) text-white lg:rotate-[0.6deg]',
  'lg:col-span-3 bg-(--brand-gold) text-(--ink-900) lg:-rotate-[0.8deg]',
  'lg:col-span-4 bg-(--surface-card) text-(--ink-900) lg:rotate-1',
  'lg:col-span-12 bg-(--brand-violet-100) text-(--ink-900)',
];

export default function QuizBank({ covers }: { covers: QuizCover[] }) {
  const total = covers.reduce((sum, c) => sum + c.questions, 0);
  return (
    <section className="grid-paper overflow-x-clip bg-(--surface-page) py-20 lg:py-32">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
        <div className="max-w-4xl">
          <h2 className="text-4xl leading-[0.98] font-extrabold text-(--ink-900) sm:text-5xl lg:text-7xl">
            {total.toLocaleString('en-NG')} questions, already written
          </h2>
          <p className="mt-6 max-w-[56ch] text-lg leading-relaxed text-(--ink-700)">
            {covers.length} University of Ilorin courses, sorted by topic, with an explanation for every answer. They are free
            and you can start without signing up.
          </p>
        </div>

        <ul data-covers className="mt-12 grid gap-4 lg:mt-16 lg:auto-rows-[minmax(250px,auto)] lg:grid-cols-12 lg:gap-5">
          {covers.map((cover, i) => (
            <li key={cover.slug} data-cover className={`${LOOKS[i % LOOKS.length]} transition-[rotate] duration-200 hover:rotate-0`}>
              <Link
                href={`/public-quizzes/${cover.slug}`}
                className="group flex h-full min-h-48 flex-col justify-between gap-8 p-6"
              >
                <span className="text-xl leading-snug font-semibold underline-offset-4 group-hover:underline">{cover.title}</span>
                <span className="flex flex-wrap items-end justify-between gap-3">
                  <span className="font-headline text-3xl leading-none font-extrabold tracking-tight whitespace-nowrap xl:text-4xl">{cover.code}</span>
                  <span className="text-base">
                    {cover.questions} questions, {cover.topics} topics
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
