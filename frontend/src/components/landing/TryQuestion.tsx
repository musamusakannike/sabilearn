'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, X } from 'lucide-react';
import { LizardHead } from './art/Lizard';
import { PaperCircle } from './art/Paper';

/** Question text arrives as HTML with the maths already rendered on the server. */
export interface RenderedQuestion {
  courseCode: string;
  courseTitle: string;
  courseHref: string;
  questionCount: number;
  questionHtml: string;
  options: Array<{ id: string; html: string; spoken: string }>;
  correctId: string;
  explanationHtml: string;
}

export default function TryQuestion({ question }: { question: RenderedQuestion }) {
  const [picked, setPicked] = useState<string | null>(null);
  const right = picked === question.correctId;

  return (
    <section className="on-gold bg-(--brand-gold) text-(--ink-900)">
      <div className="mx-auto grid max-w-[1360px] gap-10 px-5 pt-20 sm:px-8 lg:grid-cols-12 lg:pt-28">
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <h2 className="text-4xl leading-[0.98] font-extrabold sm:text-5xl lg:text-6xl">Try one now, no account needed</h2>
            <p className="mt-6 max-w-[42ch] text-lg leading-relaxed">
              This is a real question from our {question.courseCode} quiz, {question.courseTitle}. Get it right and the lizard
              will agree with you.
            </p>
          </div>
          <div className="relative mt-10 hidden w-[420px] overflow-hidden lg:block">
            <PaperCircle fill="var(--surface-page)" className="absolute top-0 left-0 w-full" />
            <LizardHead nodding={right} className="relative mt-10 ml-4 w-[360px]" />
          </div>
        </div>

        <div className="pb-20 lg:col-span-7 lg:pb-28">
          <div className="rounded-xl bg-(--surface-card) p-5 sm:p-9">
            <p
              id="try-question"
              className="font-headline text-2xl leading-snug font-bold sm:text-3xl"
              dangerouslySetInnerHTML={{ __html: question.questionHtml }}
            />
            <div role="group" aria-labelledby="try-question" className="mt-7 grid gap-3 sm:grid-cols-2">
              {question.options.map((option) => {
                const isCorrect = option.id === question.correctId;
                const isPicked = option.id === picked;
                const state = !picked
                  ? 'hover:bg-(--brand-violet-100) hover:[--rule:var(--brand-violet)]'
                  : isCorrect
                    ? 'bg-(--success-100) [--rule:var(--ink-900)]'
                    : isPicked
                      ? 'bg-(--danger-100) [--rule:var(--danger)]'
                      : 'text-(--ink-500)';
                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={picked !== null}
                    aria-label={`${option.spoken}${picked && isCorrect ? ', correct answer' : isPicked ? ', your answer, not correct' : ''}`}
                    onClick={() => setPicked(option.id)}
                    className={`flex min-h-20 items-center justify-between gap-4 rounded border-2 px-5 py-3 text-left text-xl transition-colors duration-100 disabled:cursor-default ${state}`}
                  >
                    <span dangerouslySetInnerHTML={{ __html: option.html }} />
                    {picked && isCorrect && <Check className="size-6 shrink-0" aria-hidden />}
                    {isPicked && !isCorrect && <X className="size-6 shrink-0" aria-hidden />}
                  </button>
                );
              })}
            </div>

            <div aria-live="polite">
              {picked && (
                <div className="mt-7 border-t pt-6">
                  <p className="text-lg font-bold">{right ? 'Correct.' : 'Not this time. Here is how it works.'}</p>
                  <div
                    className="mt-2 overflow-x-auto leading-relaxed text-(--ink-700)"
                    dangerouslySetInnerHTML={{ __html: question.explanationHtml }}
                  />
                  <div className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-3">
                    <Link href={question.courseHref} className="btn btn-ink">
                      Answer the other {question.questionCount - 1}
                    </Link>
                    <button type="button" onClick={() => setPicked(null)} className="text-link min-h-11">
                      Try this one again
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
