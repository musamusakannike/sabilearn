import React from 'react';
import { Check, FileText } from 'lucide-react';
import { applyGoal, DEFAULT_OPTIONS, describeRequest, GOALS, QUESTION_COUNTS } from '@/lib/study';

const PAGES = 18;
const options = applyGoal(DEFAULT_OPTIONS, 'cram');

/** A picture of the real "make a quiz" screen, built from the same labels and presets the app uses. */
export default function StudioPanel() {
  return (
    <div
      role="img"
      aria-label="The SabiLearn quiz maker with an 18-page PDF added, the goal set to Test is soon, and 20 questions chosen"
      className="rounded-xl bg-(--surface-card) p-5 text-(--ink-900) sm:p-8"
    >
      <div aria-hidden="true">
        <p className="text-base font-bold">Your notes</p>
        <div className="mt-3 flex items-center gap-3 bg-(--surface-page) p-4">
          <FileText className="size-6 shrink-0 text-(--brand-violet)" />
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold">GET 305 probability.pdf</span>
            <span className="block text-sm text-(--ink-500)">{PAGES} pages</span>
          </span>
          <span className="hidden text-sm font-semibold text-(--brand-violet) sm:block">Check text</span>
        </div>

        <p className="mt-6 text-base font-bold">What do you need?</p>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {GOALS.map((goal) => {
            const selected = goal.value === options.goal;
            return (
              <div
                key={goal.value}
                className={`rounded-lg border p-3.5 ${
                  selected ? 'bg-(--brand-violet-100) [--rule:var(--brand-violet)]' : 'max-sm:hidden'
                }`}
              >
                <span className="flex items-center justify-between font-semibold">
                  {goal.label}
                  {selected && <Check className="size-4 text-(--brand-violet)" />}
                </span>
                <span className="mt-0.5 block text-sm text-(--ink-700)">{goal.hint}</span>
              </div>
            );
          })}
        </div>

        <p className="mt-6 text-base font-bold">How many questions?</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {QUESTION_COUNTS.map((n) => (
            <span
              key={n}
              className={`grid h-11 min-w-12 place-items-center rounded-full border px-4 text-sm font-semibold ${
                n === options.questionCount ? 'bg-(--brand-violet-100) text-(--brand-violet-600) [--rule:var(--brand-violet)]' : ''
              }`}
            >
              {n}
            </span>
          ))}
        </div>

        <p className="mt-6 bg-(--brand-violet-100) p-4 text-sm leading-relaxed">
          <strong>You will get:</strong> {describeRequest('quiz', options, PAGES)}
        </p>
      </div>
    </div>
  );
}
