import { useCallback, useEffect, useRef, useState } from 'react';
import { progressApi } from '@/lib/api';
import * as haptics from '@/lib/haptics';
import { clearAssessmentProgressOffline, saveAssessmentProgressOffline } from '@/lib/offlineCourses';
import { isOnline } from '@/lib/offlineSync';
import { shuffle } from '@/lib/shuffle';
import type { AssessmentProgress, Exercise, Question } from '@/lib/types';
import { useAuthStore } from '@/store/auth.store';
import { useProgressStore } from '@/store/progress.store';

const DEFAULT_QUESTION_XP = 20;
const TYPING_PAUSE_MS = 500;

type Answers = Record<number, string>;
type Checked = Record<number, boolean>;

export interface AssessmentResult {
  scorePercent: number;
  isPassed: boolean;
  earnedXp: number;
  alreadyRewarded: boolean;
  /** Handed in without a connection, so it is waiting on this phone. */
  queued: boolean;
}

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

const prepare = (exercise: Exercise): Question[] =>
  (exercise.questions ?? []).map((question) => (question.type === 'mcq' && question.options?.length ? { ...question, options: shuffle(question.options) } : question));

const userId = () => useAuthStore.getState().user?._id;

async function clearSaved(chapterId: string) {
  if (await isOnline()) await progressApi.clearAssessmentProgress(chapterId);
  else await clearAssessmentProgressOffline(chapterId, userId());
}

/** A chapter test: answers are checked one at a time, saved as they go, and handed in at the end. */
export function useAssessment({ exercise, courseId, chapterId, saved }: { exercise: Exercise; courseId: string; chapterId: string; saved?: AssessmentProgress | null }) {
  const submitExercise = useProgressStore((state) => state.submitExercise);
  const [questions, setQuestions] = useState<Question[]>(() => prepare(exercise));
  const [index, setIndex] = useState(() => (saved ? Math.max(0, Math.min(saved.currentIndex, (exercise.questions?.length ?? 1) - 1)) : 0));
  const [answers, setAnswers] = useState<Answers>(() => saved?.userAnswers || {});
  const [checkedSteps, setCheckedSteps] = useState<Checked>(() => saved?.checkedSteps || {});
  const [submitting, setSubmitting] = useState(false);
  const [submitFailed, setSubmitFailed] = useState(false);
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const startedAt = useRef(0);
  const saveQueue = useRef<Promise<void>>(Promise.resolve());
  const typing = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const lastAdvancedFrom = useRef(-1);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  // One at a time, so a slow earlier save can never overwrite a later one.
  const persist = useCallback(
    (currentIndex: number, userAnswers: Answers, checked: Checked) => {
      clearTimeout(typing.current);
      const request = saveQueue.current
        .catch(() => undefined)
        .then(async () => {
          const state = { currentIndex, userAnswers, checkedSteps: checked };
          if (await isOnline()) await progressApi.saveAssessmentProgress(chapterId, state);
          else await saveAssessmentProgressOffline(chapterId, state, userId());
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

  const pick = (value: string) => {
    if (checked) return;
    const next = { ...answers, [index]: value };
    setAnswers(next);
    persist(index, next, checkedSteps).catch(() => {});
  };

  const type = (value: string) => {
    if (checked) return;
    const next = { ...answers, [index]: value };
    setAnswers(next);
    clearTimeout(typing.current);
    typing.current = setTimeout(() => void persist(index, next, checkedSteps).catch(() => {}), TYPING_PAUSE_MS);
  };

  const check = () => {
    if (!answer.trim() || checked) return;
    if (isCorrectAt(index)) haptics.success();
    else haptics.error();
    const next = { ...checkedSteps, [index]: true };
    setCheckedSteps(next);
    persist(index, answers, next).catch(() => {});
  };

  const submit = async () => {
    setSubmitting(true);
    setSubmitFailed(false);
    const data = await submitExercise({
      courseId,
      chapterId,
      answers: questions.map((item, position) => ({ questionId: item._id || `q_${position}`, questionXp: item.xp || DEFAULT_QUESTION_XP, isCorrect: isCorrectAt(position) })),
      duration: Math.round((Date.now() - startedAt.current) / 1000),
    }).catch(() => null);
    if (data) {
      void clearSaved(chapterId).catch(() => {});
      setResult({
        scorePercent: data.scorePercent ?? 0,
        isPassed: Boolean(data.isPassed),
        earnedXp: data.earnedXp ?? 0,
        alreadyRewarded: Boolean(data.alreadyRewarded),
        queued: Boolean(data.queued),
      });
    } else {
      lastAdvancedFrom.current = -1;
      setSubmitFailed(true);
    }
    setSubmitting(false);
  };

  const next = async () => {
    if (submitting || !checked || lastAdvancedFrom.current === index) return;
    lastAdvancedFrom.current = index;
    if (index === total - 1) return submit();
    setIndex(index + 1);
    persist(index + 1, answers, checkedSteps).catch(() => {});
  };

  const retake = () => {
    void clearSaved(chapterId).catch(() => {});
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
    pick,
    type,
    check,
    next,
    retake,
  };
}
