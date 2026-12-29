'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { progressApi } from '@/lib/api';
import { celebrate } from '@/lib/celebrate';
import { emitProgressUpdated } from '@/lib/progress-events';
import { shuffle } from '@/lib/shuffle';
import { AssessmentProgress, Exercise, Question } from '@/lib/types';

const DEFAULT_QUESTION_XP = 20;

export interface AssessmentResult {
  scorePercent: number;
  isPassed: boolean;
  earnedXp: number;
  alreadyRewarded: boolean;
}

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

interface Options {
  exercise: Exercise;
  courseId: string;
  chapterId: string;
  savedProgress?: AssessmentProgress | null;
}

const prepare = (exercise: Exercise): Question[] =>
  (exercise.questions ?? []).map((question) => (question.type === 'mcq' && question.options?.length ? { ...question, options: shuffle(question.options) } : question));

/** A chapter test: answers are checked one at a time, saved as they go, and submitted at the end. */
export function useAssessment({ exercise, courseId, chapterId, savedProgress }: Options) {
  const [questions, setQuestions] = useState<Question[]>(() => prepare(exercise));
  const [index, setIndex] = useState(() => (savedProgress ? Math.max(0, Math.min(savedProgress.currentIndex, (exercise.questions?.length ?? 1) - 1)) : 0));
  const [answers, setAnswers] = useState<Record<number, string>>(() => savedProgress?.userAnswers || {});
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>(() => savedProgress?.checkedSteps || {});
  const [submitting, setSubmitting] = useState(false);
  const [submitFailed, setSubmitFailed] = useState(false);
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const startedAt = useRef(0);
  const saveQueue = useRef<Promise<void>>(Promise.resolve());
  const lastAdvancedFrom = useRef(-1);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  // One at a time, so a slow earlier save can never overwrite a later one.
  const persist = useCallback(
    (currentIndex: number, userAnswers: Record<number, string>, checked: Record<number, boolean>) => {
      const request = saveQueue.current
        .catch(() => undefined)
        .then(async () => {
          await progressApi.saveAssessmentProgress(chapterId, { currentIndex, userAnswers, checkedSteps: checked });
        });
      saveQueue.current = request;
      return request;
    },
    [chapterId]
  );

  const total = questions.length;
  const question = questions[index];
  const answer = answers[index] || '';
  const checked = Boolean(checkedSteps[index]);
  const isCorrectAt = (position: number) => same(answers[position] || '', questions[position].correctAnswer);

  const setAnswer = (value: string) => {
    if (!checked) setAnswers((previous) => ({ ...previous, [index]: value }));
  };

  const check = () => {
    if (!answer.trim() || checked) return;
    const next = { ...checkedSteps, [index]: true };
    setCheckedSteps(next);
    persist(index, answers, next).catch(() => {});
  };

  const submit = async () => {
    setSubmitting(true);
    setSubmitFailed(false);
    try {
      const res = await progressApi.submitExercise({
        courseId,
        chapterId,
        answers: questions.map((item, position) => ({
          questionId: item._id || `q_${position}`,
          questionXp: item.xp || DEFAULT_QUESTION_XP,
          isCorrect: isCorrectAt(position),
        })),
        duration: Math.round((Date.now() - startedAt.current) / 1000),
      });
      const data = res.data;
      emitProgressUpdated();
      setResult({
        scorePercent: data.scorePercent ?? 0,
        isPassed: Boolean(data.isPassed),
        earnedXp: data.earnedXp ?? 0,
        alreadyRewarded: Boolean(data.alreadyRewarded),
      });
      void progressApi.clearAssessmentProgress(chapterId).catch(() => {});
      if (data.isPassed) void celebrate();
    } catch {
      lastAdvancedFrom.current = -1;
      setSubmitFailed(true);
    } finally {
      setSubmitting(false);
    }
  };

  const next = async () => {
    if (submitting || !checked || lastAdvancedFrom.current === index) return;
    lastAdvancedFrom.current = index;
    if (index === total - 1) {
      await submit();
      return;
    }
    setIndex(index + 1);
    persist(index + 1, answers, checkedSteps).catch(() => {});
  };

  const retake = async () => {
    await progressApi.clearAssessmentProgress(chapterId).catch(() => {});
    setQuestions(prepare(exercise));
    lastAdvancedFrom.current = -1;
    setIndex(0);
    setAnswers({});
    setCheckedSteps({});
    setResult(null);
    startedAt.current = Date.now();
  };

  return {
    questions,
    question,
    index,
    total,
    answer,
    answers,
    checked,
    isLast: index === total - 1,
    isCorrect: Boolean(question) && isCorrectAt(index),
    isCorrectAt,
    submitting,
    submitFailed,
    result,
    totalXp: questions.reduce((sum, item) => sum + (item.xp || DEFAULT_QUESTION_XP), 0),
    hasAnswers: Object.values(answers).some((value) => value.trim().length > 0),
    save: () => persist(index, answers, checkedSteps),
    setAnswer,
    check,
    next,
    retake,
  };
}
