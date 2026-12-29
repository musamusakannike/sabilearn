'use client';

import React from 'react';
import { Check, X } from 'lucide-react';
import { RichBlock, RichText } from '@/components/lesson/RichText';
import { LizardHead } from '@/components/landing/art/Lizard';

export type OptionState = 'idle' | 'selected' | 'correct' | 'wrong' | 'other';

export function optionState({ selected, correct, checked }: { selected: boolean; correct: boolean; checked: boolean }): OptionState {
  if (!checked) return selected ? 'selected' : 'idle';
  if (correct) return 'correct';
  return selected ? 'wrong' : 'other';
}

const LOOK: Record<OptionState, string> = {
  idle: 'bg-(--surface-card) [--rule:var(--ink-500)] hover:[--rule:var(--ink-900)]',
  selected: 'bg-(--brand-violet-100) [--rule:var(--brand-violet)]',
  correct: 'bg-(--success-100) [--rule:var(--success-text)]',
  wrong: 'bg-(--danger-100) [--rule:var(--danger-text)]',
  other: 'bg-transparent [--rule:var(--line)]',
};

/** The question itself, as the screen's heading. */
export function QuestionTitle({ text, headingRef }: { text: string; headingRef?: React.Ref<HTMLHeadingElement> }) {
  return (
    <h1
      ref={headingRef}
      tabIndex={-1}
      className="font-text text-[1.35rem] wrap-anywhere leading-snug font-semibold text-(--ink-900) outline-none sm:text-2xl"
      style={{ letterSpacing: 0, fontFamily: 'var(--font-body)', textWrap: 'pretty' }}
    >
      <RichBlock text={text} />
    </h1>
  );
}

/** One set of answers, used by lessons, chapter tests and every quiz. */
export function AnswerOptions({ options, label = 'Answers' }: { options: Array<{ key: string; text: string; state: OptionState; onSelect: () => void }>; label?: string }) {
  return (
    <ul aria-label={label} className="grid grid-cols-1 gap-3">
      {options.map((option, index) => {
        const done = option.state === 'correct' || option.state === 'wrong' || option.state === 'other';
        return (
          <li key={option.key}>
            <button
              type="button"
              aria-pressed={option.state === 'selected' || option.state === 'wrong'}
              disabled={done}
              onClick={option.onSelect}
              className={`flex min-h-14 w-full items-center gap-4 rounded border-2 px-4 py-3 text-left text-lg text-(--ink-900) transition-colors duration-100 disabled:cursor-default ${LOOK[option.state]}`}
            >
              <span aria-hidden="true" className="w-4 shrink-0 font-headline font-bold">
                {String.fromCharCode(65 + index)}
              </span>
              <span className="min-w-0 flex-1 break-words">
                <RichText text={option.text} />
              </span>
              {option.state === 'correct' && (
                <span className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-(--success-text)">
                  <Check className="size-5" strokeWidth={3} aria-hidden /> <span className="max-sm:sr-only">Correct answer</span>
                </span>
              )}
              {option.state === 'wrong' && (
                <span className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-(--danger-text)">
                  <X className="size-5" strokeWidth={3} aria-hidden /> <span className="max-sm:sr-only">Your answer</span>
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** What happened and why. The lizard nods for a right answer. */
export function Verdict({ correct, answer, explanation }: { correct: boolean; answer?: string; explanation?: string }) {
  return (
    <div role="status" className={`relative overflow-hidden rounded-md p-5 text-(--ink-900) ${correct ? 'bg-(--success-100) pr-28 sm:pr-36' : 'bg-(--surface-sunken)'}`}>
      <p className="font-headline text-xl font-bold">{correct ? 'Correct' : 'Not quite'}</p>
      {!correct && answer && (
        <p className="mt-1">
          The answer is <strong className="font-semibold"><RichText text={answer} /></strong>
        </p>
      )}
      {explanation && (
        <div className="mt-2 max-w-[65ch]">
          <RichBlock text={explanation} />
        </div>
      )}
      {correct && <LizardHead nodding className="absolute right-2 bottom-0 w-24 sm:right-4 sm:w-28" />}
    </div>
  );
}
