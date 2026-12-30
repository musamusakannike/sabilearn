import { useCallback, useEffect, useRef, useState } from 'react';
import type { Topic } from '@/lib/types';
import { useProgressStore } from '@/store/progress.store';

/** "kept" means saved on this phone and waiting for a connection. */
export type SaveState = 'idle' | 'saving' | 'saved' | 'kept' | 'failed';

/** Where the student is in a lesson, and what gets saved about it. */
export function useLesson(topic: Topic) {
  const steps = topic.contents || [];
  const total = steps.length;
  const [index, setIndex] = useState(0);
  const [quizAnswered, setQuizAnswered] = useState(false);
  const [finished, setFinished] = useState(false);
  const [courseComplete, setCourseComplete] = useState(false);
  const [earnedXp, setEarnedXp] = useState(0);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [ready, setReady] = useState(false);
  const lastAdvancedFrom = useRef(-1);
  const { saveContentPosition, fetchTopicProgress, completeTopic, fetchDashboard } = useProgressStore();

  // Resume where the student last left off.
  useEffect(() => {
    let cancelled = false;
    fetchTopicProgress(topic._id)
      .then((progress) => {
        if (cancelled || !progress) return;
        if (progress.isCompleted) setIndex(Math.min(progress.lastContentIndex, Math.max(0, total - 1)));
        else if (progress.lastContentIndex > 0 && progress.lastContentIndex < total) setIndex(progress.lastContentIndex);
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic._id]);

  useEffect(() => {
    if (finished || !ready || total === 0) return;
    void saveContentPosition({ course: topic.course, topic: topic._id, contentIndex: index });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, topic._id, finished, ready]);

  const step = steps[index];
  const isLastStep = index === total - 1;
  const canContinue = step?.type !== 'quiz' || quizAnswered;

  const complete = useCallback(async () => {
    setSaveState('saving');
    const res = await completeTopic({ courseId: topic.course, topicId: topic._id });
    if (!res.success) return setSaveState('failed');
    setSaveState(res.queued ? 'kept' : 'saved');
    setEarnedXp(res.earnedXp ?? 0);
    setCourseComplete(Boolean(res.isCourseComplete));
    void fetchDashboard();
  }, [topic.course, topic._id, completeTopic, fetchDashboard]);

  const next = () => {
    if (!canContinue || lastAdvancedFrom.current === index) return;
    lastAdvancedFrom.current = index;
    if (isLastStep) {
      setFinished(true);
      void complete();
      return;
    }
    setQuizAnswered(false);
    setIndex(index + 1);
  };

  const previous = () => {
    if (index === 0) return;
    lastAdvancedFrom.current = -1;
    setQuizAnswered(true);
    setIndex(index - 1);
  };

  return { step, index, total, isLastStep, canContinue, finished, courseComplete, earnedXp, saveState, ready, next, previous, retrySave: complete, markAnswered: () => setQuizAnswered(true) };
}
