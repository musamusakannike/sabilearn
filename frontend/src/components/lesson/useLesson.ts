'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { progressApi } from '@/lib/api';
import { celebrate } from '@/lib/celebrate';
import { emitProgressUpdated } from '@/lib/progress-events';
import { Topic } from '@/lib/types';
import { useProgressStore } from '@/store/progress.store';
import { useLessonViewStore } from '@/store/lesson-view.store';

export type SaveState = 'idle' | 'saving' | 'saved' | 'failed';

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
  const [hasLoadedProgress, setHasLoadedProgress] = useState(false);
  const lastAdvancedFromIndexRef = useRef(-1);
  const { saveContentPosition, fetchTopicProgress } = useProgressStore();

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
        if (!cancelled) setHasLoadedProgress(true);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic._id]);

  useEffect(() => {
    if (finished || !hasLoadedProgress || total === 0) return;
    saveContentPosition({ course: topic.course, topic: topic._id, contentIndex: index });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, topic._id, finished, hasLoadedProgress]);

  const step = steps[index];
  const isLastStep = index === total - 1;
  const canContinue = step?.type !== 'quiz' || quizAnswered;

  const complete = useCallback(async () => {
    setSaveState('saving');
    try {
      const res = await progressApi.completeTopic({ courseId: topic.course, topicId: topic._id });
      setSaveState('saved');
      setEarnedXp(res.data?.earnedXp ?? 0);
      emitProgressUpdated();
      if (res.data?.progress?.isCompleted === true) {
        setCourseComplete(true);
        void celebrate();
      }
    } catch {
      setSaveState('failed');
    }
  }, [topic.course, topic._id]);

  const next = useCallback(() => {
    if (!canContinue || lastAdvancedFromIndexRef.current === index) return;
    lastAdvancedFromIndexRef.current = index;
    if (isLastStep) {
      setFinished(true);
      void complete();
      return;
    }
    setQuizAnswered(false);
    setIndex(index + 1);
  }, [canContinue, index, isLastStep, complete]);

  const previous = useCallback(() => {
    if (index === 0) return;
    lastAdvancedFromIndexRef.current = -1;
    setQuizAnswered(true);
    setIndex(index - 1);
  }, [index]);

  return {
    step,
    index,
    total,
    isLastStep,
    canContinue,
    finished,
    courseComplete,
    earnedXp,
    saveState,
    ready: hasLoadedProgress,
    next,
    previous,
    retrySave: complete,
    markAnswered: useCallback(() => setQuizAnswered(true), []),
  };
}

export function useFullscreen() {
  const { isFullscreen, setIsFullscreen, syncFromStorage } = useLessonViewStore();

  useEffect(() => {
    syncFromStorage();
  }, [syncFromStorage]);

  const toggle = useCallback(async () => {
    setIsFullscreen(!isFullscreen);
    try {
      if (isFullscreen) {
        if (document.fullscreenElement) await document.exitFullscreen();
      } else if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
      }
    } catch {
      // The browser may refuse real fullscreen. Hiding the app frame still works.
    }
  }, [isFullscreen, setIsFullscreen]);

  const leave = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }, []);

  return { isFullscreen, toggle, leave };
}

interface Keys {
  onNext: () => void;
  onPrevious: () => void;
  onToggleFullscreen: () => void;
  isFullscreen: boolean;
}

/** F for fullscreen, arrows to move, Enter to continue. Never while typing, in a dialog, or on a control of its own. */
export function useLessonKeys({ onNext, onPrevious, onToggleFullscreen, isFullscreen }: Keys) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
      if (target?.isContentEditable || target?.closest('input, textarea, select, .monaco-editor')) return;
      if (document.querySelector('dialog[open]')) return;

      if (event.key.toLowerCase() === 'f') {
        event.preventDefault();
        onToggleFullscreen();
      } else if (event.key === 'Escape' && isFullscreen) {
        event.preventDefault();
        onToggleFullscreen();
      } else if (event.key === 'Enter' && !event.shiftKey && !target?.closest('button, a, summary, audio, video')) {
        event.preventDefault();
        onNext();
      } else if (!target?.closest('pre, [data-scroll], audio, video')) {
        if (event.key === 'ArrowRight') onNext();
        if (event.key === 'ArrowLeft') onPrevious();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onNext, onPrevious, onToggleFullscreen, isFullscreen]);
}
