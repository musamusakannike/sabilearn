'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { celebrate } from '@/lib/celebrate';
import { formatKobo } from '@/lib/money';
import { PublicQuizCourse, PublicQuizTopic, RecommendedCourse } from '@/types/public-quiz';
import AnswerReview from '@/components/app/AnswerReview';
import Tabs from '@/components/app/Tabs';

const PASS_PERCENT = 65;
/** Long quizzes hold hundreds of formulas, so the review is drawn in parts. */
const PER_PART = 25;

interface QuizResultsProps {
  course: PublicQuizCourse;
  topic: PublicQuizTopic;
  answers: Record<number, string>;
  recommendedCourse?: RecommendedCourse;
  base: string;
  onAgain: () => void;
}

export default function QuizResults({ course, topic, answers, recommendedCourse, base, onAgain }: QuizResultsProps) {
  const items = useMemo(
    () =>
      topic.questions.map((question, index) => {
        const picked = question.options.find((option) => option.id === answers[index]);
        const isCorrect = answers[index] === question.correctAnswer;
        return {
          question: question.question,
          answer: picked?.text ?? '',
          correctAnswer: question.options.find((option) => option.id === question.correctAnswer)?.text ?? '',
          isCorrect,
          explanation: [!isCorrect && picked?.whyWrong, question.explanation].filter(Boolean).join('\n\n'),
        };
      }),
    [topic, answers]
  );
  const missed = items.filter((item) => !item.isCorrect);
  const [show, setShow] = useState<'missed' | 'all'>(missed.length ? 'missed' : 'all');
  const [limit, setLimit] = useState(PER_PART);

  const total = items.length;
  const correct = total - missed.length;
  const skipped = total - Object.keys(answers).length;
  const percent = Math.round((correct / total) * 100);
  const passed = percent >= (course.confettiThreshold ?? PASS_PERCENT);

  useEffect(() => {
    if (passed) void celebrate();
  }, [passed]);

  const list = show === 'missed' ? missed : items;
  return (
    <main className="mx-auto max-w-3xl px-5 py-10 sm:px-6 sm:py-16">
      <h1 className="font-headline text-4xl leading-tight font-bold text-(--ink-900) sm:text-5xl">Quiz finished</h1>
      <p className="mt-2 text-lg">{course.code}: {topic.title}</p>
      <p className="mt-7 font-headline text-7xl leading-none font-bold text-(--ink-900) tabular-nums">{percent}%</p>
      <p className="mt-3 text-lg text-(--ink-900)">
        {correct} of {total} correct{skipped > 0 && `, ${skipped} not answered`}.
      </p>
      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={onAgain} className="btn btn-gold">
          Try again
        </button>
        <Link href={base} className="btn btn-outline">
          More {course.code} quizzes
        </Link>
      </div>

      {recommendedCourse && (
        <section aria-labelledby="learn-more" className="on-violet mt-12 rounded-md bg-(--brand-violet) p-6 text-white sm:p-8">
          <h2 id="learn-more" className="font-headline text-2xl leading-tight font-bold">
            Learn this topic from the start
          </h2>
          <p className="mt-2 text-lg">
            {recommendedCourse.title}, {recommendedCourse.isFree ? 'free' : formatKobo(recommendedCourse.price)}
            {recommendedCourse.chaptersCount ? `, ${recommendedCourse.chaptersCount} chapters` : ''}.
          </p>
          <Link href={`/courses/${recommendedCourse.slug}`} className="mt-4 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
            See the course
          </Link>
        </section>
      )}

      <div className="mt-12">
        {missed.length > 0 && missed.length < total && (
          <Tabs
            label="Which answers"
            value={show}
            onChange={(value) => {
              setShow(value);
              setLimit(PER_PART);
            }}
            items={[
              { value: 'missed', label: 'To go over', count: missed.length },
              { value: 'all', label: 'All answers', count: total },
            ]}
          />
        )}
        <AnswerReview items={list.slice(0, limit)} title={show === 'missed' ? 'Questions to go over' : 'Your answers'} />
        {list.length > limit && (
          <button type="button" onClick={() => setLimit(limit + PER_PART)} className="btn btn-outline mt-8">
            Show {Math.min(PER_PART, list.length - limit)} more
          </button>
        )}
      </div>
    </main>
  );
}
