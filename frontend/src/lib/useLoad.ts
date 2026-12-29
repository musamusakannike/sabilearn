'use client';

import { Dispatch, SetStateAction, useCallback, useEffect, useState } from 'react';

export interface Loaded<T> {
  data: T | null;
  /** HTTP status of the failed request, 0 when the server was not reached, null when nothing failed. */
  failure: number | null;
  reload: () => void;
  setData: Dispatch<SetStateAction<T | null>>;
}

/** Loads data for a screen. Wrap `load` in useCallback; a new function loads again, and late answers to an old one are dropped. */
export function useLoad<T>(load: () => Promise<T>): Loaded<T> {
  const [data, setData] = useState<T | null>(null);
  const [failure, setFailure] = useState<number | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    load().then(
      (next) => {
        if (!current) return;
        setData(next);
        setFailure(null);
      },
      (reason) => {
        if (current) setFailure((reason as { response?: { status?: number } })?.response?.status ?? 0);
      }
    );
    return () => {
      current = false;
    };
  }, [load, attempt]);

  const reload = useCallback(() => {
    setFailure(null);
    setAttempt((count) => count + 1);
  }, []);

  return { data, failure, reload, setData };
}
