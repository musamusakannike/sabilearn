'use client';

import React from 'react';
import Link from 'next/link';
import { Course } from '@/lib/types';
import { NextStep, plainTitle, stepHref } from '@/lib/course-path';
import { markOpened } from '@/components/courses/ChapterList';
import CourseBanner from '@/components/app/CourseBanner';

/** The one thing to do next, named exactly. */
export function NextUp({ course, percent, step }: { course: Course; percent: number; step: NextStep | null }) {
  const isTest = step?.kind === 'test';
  const place = step ? (isTest ? `Chapter ${step.chapterNumber} test` : `Chapter ${step.chapterNumber}, ${plainTitle(step.chapter.title)}`) : course.category;
  const title = step ? (isTest ? plainTitle(step.chapter.title) : step.topic.title) : course.title;
  const label = !step ? 'Open the course' : isTest ? 'Take the test' : step.started ? 'Continue lesson' : 'Start lesson';

  return (
    <section aria-label="Next lesson" className="on-violet grid-paper grid grid-cols-1 overflow-hidden rounded-md bg-(--brand-violet) text-white sm:grid-cols-[minmax(0,1fr)_38%]">
      <div className="flex flex-col items-start p-6 sm:p-8">
        <p className="font-medium">{place}</p>
        <h2 className="mt-2 font-headline text-[clamp(1.75rem,4vw,2.5rem)] leading-[1.08] font-extrabold tracking-[-0.03em]">{title}</h2>
        <div className="mt-auto w-full pt-8">
          <Link
            href={step ? stepHref(course._id, step) : `/dashboard/courses/${course._id}`}
            onClick={() => step?.kind === 'lesson' && markOpened(course._id, step.chapter._id, step.topic)}
            className="btn btn-gold w-full sm:w-auto"
          >
            {label}
          </Link>
          <div className="mt-6 flex items-center gap-3">
            <div
              role="progressbar"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${course.title}: ${percent}% done`}
              className="h-2.5 flex-1 overflow-hidden rounded-sm bg-(--brand-violet-600)"
            >
              <div className="h-full origin-left bg-white" style={{ transform: `scaleX(${percent / 100})` }} />
            </div>
            <span className="font-semibold">{percent}%</span>
          </div>
          <Link href={`/dashboard/courses/${course._id}`} className="mt-1 inline-flex min-h-11 items-center underline underline-offset-4 hover:decoration-2">
            {course.title}
          </Link>
        </div>
      </div>
      <CourseBanner course={course} className="mr-8 hidden aspect-[4/3] self-center sm:block" />
    </section>
  );
}

const ACTIONS = [
  { href: '/dashboard/ai/quiz', title: 'Make a quiz', body: 'Upload slides or photos of your notes and practise with questions from them.' },
  { href: '/dashboard/ai/course-architect', title: 'Make a course', body: 'Turn a long handout into chapters, lessons and tests.' },
  { href: '/dashboard/ai/summary', title: 'Summarise notes', body: 'Paste a long passage and get the main points.' },
  { href: '/dashboard/ai/ask', title: 'Ask a question', body: 'Get an explanation, based on your own notes if you add them.' },
];

export function UseYourNotes() {
  return (
    <section aria-labelledby="notes-title" className="grid gap-x-12 gap-y-4 lg:grid-cols-[4fr_8fr]">
      <div>
        <h2 id="notes-title" className="font-headline text-2xl sm:text-3xl leading-tight font-bold tracking-tight text-(--ink-900)">
          Use your notes
        </h2>
        <p className="mt-2 max-w-[40ch]">For the topic your lecturer set that is not in any course.</p>
      </div>
      <ul className="border-t">
        {ACTIONS.map((action) => (
          <li key={action.href}>
            <Link href={action.href} className="group grid gap-x-6 gap-y-0.5 border-b py-4 hover:bg-(--surface-sunken) sm:grid-cols-[13rem_1fr] sm:px-3">
              <span className="font-headline text-xl font-bold text-(--ink-900) decoration-2 underline-offset-4 group-hover:underline">{action.title}</span>
              <span>{action.body}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
