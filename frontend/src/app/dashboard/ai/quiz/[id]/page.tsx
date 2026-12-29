'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ChevronLeft, Clock } from 'lucide-react';
import { aiApi } from '@/lib/api';
import { AiHistoryItem, AiQuizQuestion } from '@/lib/types';
import { useLoad } from '@/lib/useLoad';
import AnswerReview from '@/components/app/AnswerReview';
import { useConfirm } from '@/components/app/Dialog';
import FocusFrame from '@/components/app/FocusFrame';
import { AnswerOptions, optionState, QuestionTitle, Verdict } from '@/components/app/Question';
import { ErrorState, Skeleton } from '@/components/app/States';

const ALL_QUIZZES = '/dashboard/ai/quiz';

function readQuestions(result: unknown): AiQuizQuestion[] {
  if (Array.isArray(result)) return result;
  if (typeof result !== 'string') return [];
  try {
    const parsed = JSON.parse(result.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim());
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function QuizPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data, failure, reload } = useLoad(
    useCallback(async () => {
      const quiz = (await aiApi.getHistoryById(id)).data.data as AiHistoryItem;
      return { quiz, questions: readQuestions(quiz.result) };
    }, [id])
  );

  if (data?.questions.length) return <Quiz quiz={data.quiz} questions={data.questions} onClose={() => router.push(ALL_QUIZZES)} />;

  const missing = failure === 404 || failure === 400 || Boolean(data);
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      {failure === null && !data ? (
        <div role="status" className="grid gap-4">
          <span className="sr-only">Opening your quiz</span>
          <Skeleton className="h-9 w-4/5" />
          <Skeleton className="mt-4 h-14" />
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
        </div>
      ) : (
        <>
          <ErrorState title={missing ? 'This quiz is not available' : 'The quiz did not load'} onRetry={missing ? undefined : reload}>
            {missing ? 'It may have been deleted, or it has no questions.' : undefined}
          </ErrorState>
          <button type="button" onClick={() => router.push(ALL_QUIZZES)} className="btn btn-outline mt-6">
            All quizzes
          </button>
        </>
      )}
    </div>
  );
}

function Quiz({ quiz, questions, onClose }: { quiz: AiHistoryItem; questions: AiQuizQuestion[]; onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [finished, setFinished] = useState(false);
  const [timeRanOut, setTimeRanOut] = useState(false);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [confirm, confirmDialog] = useConfirm();
  const heading = useRef<HTMLHeadingElement>(null);

  const total = questions.length;
  const minutes = Number(quiz.metadata?.timeLimitMinutes) || 0;
  const instant = quiz.metadata?.feedback === 'instant';
  const question = questions[index];
  const chosen = answers[index];
  const revealed = instant && chosen !== undefined;
  const isLast = index === total - 1;

  useEffect(() => {
    if (!deadline || finished) return;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0) {
        setTimeRanOut(true);
        setFinished(true);
      }
    }, 500);
    return () => clearInterval(timer);
  }, [deadline, finished]);

  const seen = useRef(index);
  useEffect(() => {
    if (seen.current === index && !finished) return;
    seen.current = index;
    heading.current?.focus({ preventScroll: true });
  }, [index, finished]);

  const start = () => {
    setSecondsLeft(minutes * 60);
    setDeadline(Date.now() + minutes * 60_000);
  };

  const pick = (option: number) => {
    if (!revealed) setAnswers((previous) => ({ ...previous, [index]: option }));
  };

  const finish = async () => {
    const missing = total - Object.keys(answers).length;
    const sure =
      !missing ||
      (await confirm({
        title: `${missing} question${missing === 1 ? ' is' : 's are'} not answered`,
        body: 'They will be marked wrong.',
        confirmLabel: 'Finish anyway',
        cancelLabel: 'Keep going',
      }));
    if (sure) setFinished(true);
  };

  const close = async () => {
    const started = Object.keys(answers).length > 0;
    if (started && !(await confirm({ title: 'Leave the quiz?', body: 'Your answers so far are not kept.', confirmLabel: 'Leave', cancelLabel: 'Keep going', danger: true }))) return;
    onClose();
  };

  const again = () => {
    setAnswers({});
    setFinished(false);
    setTimeRanOut(false);
    setDeadline(null);
    setIndex(0);
  };

  if (finished) {
    const review = questions.map((item, position) => {
      const right = item.options.find((option) => option.isCorrect)?.text ?? '';
      const picked = answers[position] === undefined ? undefined : item.options[answers[position]];
      return {
        question: item.question,
        answer: picked?.text ?? '',
        correctAnswer: right,
        isCorrect: Boolean(picked?.isCorrect),
        explanation: [item.explanation, item.page ? `From page ${item.page} of your notes.` : ''].filter(Boolean).join('\n\n'),
      };
    });
    const correct = review.filter((item) => item.isCorrect).length;
    return (
      <div className="min-h-full bg-(--surface-page)">
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
          <h1 ref={heading} tabIndex={-1} className="font-headline text-4xl leading-tight font-bold text-(--ink-900) outline-none sm:text-5xl">
            {timeRanOut ? 'Time is up' : 'Quiz finished'}
          </h1>
          <p className="mt-2 text-lg">{quiz.title}</p>
          <p className="mt-7 font-headline text-7xl leading-none font-bold text-(--ink-900) tabular-nums">{Math.round((correct / total) * 100)}%</p>
          <p className="mt-3 text-lg text-(--ink-900)">
            {correct} of {total} correct.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={again} className="btn btn-gold">
              Try again
            </button>
            <button type="button" onClick={onClose} className="btn btn-outline">
              All quizzes
            </button>
          </div>
          <AnswerReview items={review} />
        </div>
      </div>
    );
  }

  if (minutes > 0 && !deadline) {
    return (
      <div className="grid min-h-full place-items-center bg-(--surface-page) px-4 py-10 sm:px-6">
        <div className="w-full max-w-xl">
          <h1 className="font-headline text-4xl leading-tight font-bold text-(--ink-900) sm:text-5xl">{quiz.title}</h1>
          <p className="mt-4 text-lg text-(--ink-900)">
            {total} questions in {minutes} minutes. The clock starts when you do, and we mark what you have when time ends.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={start} className="btn btn-gold">
              Start the quiz
            </button>
            <button type="button" onClick={onClose} className="btn btn-outline">
              All quizzes
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <FocusFrame
        title={quiz.title}
        step={index + 1}
        total={total}
        onClose={close}
        closeLabel="Leave the quiz"
        scrollKey={index}
        tools={
          deadline && (
            <span role="timer" className={`flex items-center gap-1.5 font-semibold tabular-nums ${secondsLeft <= 60 ? 'text-(--danger-text)' : 'text-(--ink-900)'}`}>
              <Clock className="size-5" aria-hidden /> {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}
            </span>
          )
        }
        footer={
          <>
            {index > 0 && (
              <button type="button" onClick={() => setIndex(index - 1)} aria-label="Previous question" className="btn btn-outline shrink-0 px-4!">
                <ChevronLeft className="size-5" aria-hidden />
                <span className="max-sm:sr-only">Previous</span>
              </button>
            )}
            <button type="button" onClick={() => (isLast ? finish() : setIndex(index + 1))} className={`btn flex-1 sm:ml-auto sm:min-w-52 sm:flex-none ${chosen === undefined ? 'btn-outline' : 'btn-gold'}`}>
              {isLast ? 'Finish quiz' : chosen === undefined ? 'Skip for now' : 'Next question'}
            </button>
          </>
        }
      >
        <div key={index} className="grid grid-cols-1 gap-7">
          <QuestionTitle text={question.question} headingRef={heading} />
          <AnswerOptions
            options={question.options.map((option, position) => ({
              key: String(position),
              text: option.text,
              state: optionState({ selected: chosen === position, correct: option.isCorrect, checked: revealed }),
              onSelect: () => pick(position),
            }))}
          />
          {revealed && (
            <Verdict
              correct={Boolean(question.options[chosen]?.isCorrect)}
              answer={question.options.find((option) => option.isCorrect)?.text}
              explanation={[question.explanation, question.page ? `From page ${question.page} of your notes.` : ''].filter(Boolean).join('\n\n')}
            />
          )}
        </div>
      </FocusFrame>
      {confirmDialog}
    </>
  );
}
