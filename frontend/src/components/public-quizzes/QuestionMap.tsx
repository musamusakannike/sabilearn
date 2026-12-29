import React from 'react';
import { PublicQuizQuestion } from '@/types/public-quiz';

const LOOK = {
  Correct: 'bg-(--success-100) text-(--success-text) [--rule:var(--success-text)]',
  Wrong: 'bg-(--danger-100) text-(--danger-text) [--rule:var(--danger-text)]',
  Skipped: 'border-dashed text-(--ink-900) [--rule:var(--ink-900)]',
  'Not seen': 'text-(--ink-700) [--rule:var(--line)]',
};
type State = keyof typeof LOOK;

interface QuestionMapProps {
  questions: PublicQuizQuestion[];
  answers: Record<number, string>;
  current: number;
  furthest: number;
  onPick: (index: number) => void;
}

export default function QuestionMap({ questions, answers, current, furthest, onPick }: QuestionMapProps) {
  const states = questions.map((question, index): State => {
    if (answers[index] !== undefined) return answers[index] === question.correctAnswer ? 'Correct' : 'Wrong';
    return index <= furthest ? 'Skipped' : 'Not seen';
  });
  return (
    <>
      <ul className="mb-5 grid grid-cols-2 gap-2">
        {(Object.keys(LOOK) as State[]).map((state) => (
          <li key={state} className="flex items-center gap-2 text-(--ink-900)">
            <span aria-hidden="true" className={`size-5 rounded-sm border-2 ${LOOK[state]}`} />
            {states.filter((item) => item === state).length} {state.toLowerCase()}
          </li>
        ))}
      </ul>
      <ol className="grid grid-cols-[repeat(auto-fill,minmax(3rem,1fr))] gap-2">
        {states.map((state, index) => (
          <li key={index}>
            <button
              type="button"
              aria-label={`Question ${index + 1}, ${state.toLowerCase()}`}
              aria-current={index === current ? 'step' : undefined}
              onClick={() => onPick(index)}
              className={`min-h-11 w-full rounded border-2 font-semibold tabular-nums ${LOOK[state]} ${index === current ? 'outline-3 outline-offset-1 outline-(--brand-violet)' : ''}`}
            >
              {index + 1}
            </button>
          </li>
        ))}
      </ol>
    </>
  );
}
