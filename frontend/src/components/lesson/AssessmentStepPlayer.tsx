'use client';

import React, { useEffect, useRef } from 'react';
import { AssessmentProgress, Exercise } from '@/lib/types';
import { useConfirm } from '@/components/app/Dialog';
import FocusFrame from '@/components/app/FocusFrame';
import { AnswerOptions, optionState, QuestionTitle, Verdict } from '@/components/app/Question';
import AnswerReview from '@/components/app/AnswerReview';
import { useAssessment } from './useAssessment';

interface AssessmentStepPlayerProps {
  exercise: Exercise;
  courseId: string;
  chapterId: string;
  chapterTitle: string;
  savedProgress?: AssessmentProgress | null;
  onClose: () => void;
}

export default function AssessmentStepPlayer({ exercise, courseId, chapterId, chapterTitle, savedProgress, onClose }: AssessmentStepPlayerProps) {
  const test = useAssessment({ exercise, courseId, chapterId, savedProgress });
  const [confirm, confirmDialog] = useConfirm();
  const heading = useRef<HTMLHeadingElement>(null);
  const { question, checked, isCorrect, index, total, result } = test;

  const seen = useRef(index);
  useEffect(() => {
    if (seen.current === index && !result) return;
    seen.current = index;
    heading.current?.focus({ preventScroll: true });
  }, [index, result]);

  const requestClose = async () => {
    if (!result && test.hasAnswers) {
      const saved = await test.save().then(() => true, () => false);
      const leave = await confirm(
        saved
          ? { title: 'Leave the test?', body: 'Your answers are saved. You can carry on from this question later.', confirmLabel: 'Leave', cancelLabel: 'Keep going' }
          : {
              title: 'Your latest answer is not saved',
              body: 'We could not reach the server. If you leave now, you may have to answer this question again.',
              confirmLabel: 'Leave anyway',
              cancelLabel: 'Stay',
              danger: true,
            }
      );
      if (!leave) return;
    }
    onClose();
  };

  if (result) {
    const correct = test.questions.filter((_, position) => test.isCorrectAt(position)).length;
    return (
      <div className="min-h-full bg-(--surface-page)">
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
          <h1 ref={heading} tabIndex={-1} className="font-headline text-4xl leading-tight font-bold text-(--ink-900) outline-none sm:text-5xl">
            {result.isPassed ? 'You passed' : 'Not a pass yet'}
          </h1>
          <p className="mt-2 text-lg text-(--ink-700)">{chapterTitle}</p>
          <p className="mt-7 font-headline text-7xl leading-none font-bold text-(--ink-900) tabular-nums">{result.scorePercent}%</p>
          <p className="mt-3 text-lg text-(--ink-900)">
            {correct} of {total} correct.{' '}
            {result.earnedXp > 0
              ? `You earned ${result.earnedXp} XP.`
              : result.alreadyRewarded
                ? 'You already earned the XP for this test, so this one was practice.'
                : !result.isPassed && `You need 50% to pass and earn up to ${test.totalXp} XP.`}
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={onClose} className={`btn ${result.isPassed ? 'btn-gold' : 'btn-outline order-last'}`}>
              Back to the course
            </button>
            <button type="button" onClick={test.retake} className={`btn ${result.isPassed ? 'btn-outline' : 'btn-gold'}`}>
              Take it again
            </button>
          </div>
          <AnswerReview
            items={test.questions.map((item, position) => ({
              question: item.question,
              answer: test.answers[position] || '',
              correctAnswer: item.correctAnswer,
              isCorrect: test.isCorrectAt(position),
              explanation: item.explanation,
            }))}
          />
        </div>
      </div>
    );
  }

  return (
    <>
      <FocusFrame
        title={chapterTitle}
        step={index + 1}
        total={total}
        onClose={requestClose}
        closeLabel="Leave the test"
        scrollKey={index}
        footer={
          checked ? (
            <button type="button" disabled={test.submitting} onClick={test.next} className="btn btn-gold flex-1 sm:ml-auto sm:min-w-52 sm:flex-none">
              {test.submitting ? 'Marking your test' : test.isLast ? 'Finish test' : 'Next question'}
            </button>
          ) : (
            <button type="button" disabled={!test.answer.trim()} onClick={test.check} className="btn btn-ink flex-1 sm:ml-auto sm:min-w-52 sm:flex-none">
              Check answer
            </button>
          )
        }
      >
        <div key={index} className="grid grid-cols-1 gap-7">
          <QuestionTitle text={question.question} headingRef={heading} />
          {question.type === 'mcq' ? (
            <AnswerOptions
              options={(question.options || []).map((option) => ({
                key: option,
                text: option,
                state: optionState({ selected: test.answer === option, correct: option === question.correctAnswer, checked }),
                onSelect: () => test.setAnswer(option),
              }))}
            />
          ) : (
            <div>
              <label htmlFor="typed-answer" className="font-semibold text-(--ink-900)">
                Your answer
              </label>
              <input
                id="typed-answer"
                type="text"
                value={test.answer}
                readOnly={checked}
                onChange={(event) => test.setAnswer(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !checked) test.check();
                }}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                className="field mt-2"
              />
            </div>
          )}
          {checked && <Verdict correct={isCorrect} answer={question.correctAnswer} explanation={question.explanation} />}
          {test.submitFailed && (
            <p role="alert" className="font-semibold text-(--danger-text)">
              Your test was not submitted. Check your connection, then press Finish test again. Your answers are still here.
            </p>
          )}
        </div>
      </FocusFrame>
      {confirmDialog}
    </>
  );
}
