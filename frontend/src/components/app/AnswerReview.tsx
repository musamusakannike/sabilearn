import React from 'react';
import { Check, X } from 'lucide-react';
import { RichBlock, RichText } from '@/components/lesson/RichText';

export interface ReviewItem {
  question: string;
  answer: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanation?: string;
}

/** Every question after a test or quiz, with what was right and why. */
export default function AnswerReview({ items, title = 'Your answers' }: { items: ReviewItem[]; title?: string }) {
  return (
    <section className="mt-14">
      <h2 className="font-headline text-2xl sm:text-3xl font-bold text-(--ink-900)">{title}</h2>
      <ol className="mt-4 border-t [--rule:var(--ink-900)]">
        {items.map((item, index) => (
          <li key={index} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3 border-b py-6 [--rule:var(--line)]">
            {item.isCorrect ? (
              <Check className="mt-0.5 size-6 text-(--success-text)" strokeWidth={3} aria-label="Correct" />
            ) : (
              <X className="mt-0.5 size-6 text-(--danger-text)" strokeWidth={3} aria-label="Wrong" />
            )}
            <div className="min-w-0 text-(--ink-900)">
              <h3 className="font-text text-lg leading-snug font-semibold" style={{ fontFamily: 'var(--font-body)', letterSpacing: 0 }}>
                <RichBlock text={item.question} />
              </h3>
              <dl className="mt-3 grid gap-1">
                <div>
                  <dt className="inline text-(--ink-700)">You answered: </dt>
                  <dd className="inline font-semibold">{item.answer ? <RichText text={item.answer} /> : 'nothing'}</dd>
                </div>
                {!item.isCorrect && (
                  <div>
                    <dt className="inline text-(--ink-700)">The answer is: </dt>
                    <dd className="inline font-semibold">
                      <RichText text={item.correctAnswer} />
                    </dd>
                  </div>
                )}
              </dl>
              {item.explanation && (
                <div className="mt-3 max-w-[65ch] text-(--ink-700)">
                  <RichBlock text={item.explanation} />
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
