import { useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { useFocusEffect } from 'expo-router';

export interface Loaded<T> {
  data: T | null;
  /** HTTP status of the failed request, 0 when the server was not reached, null when nothing failed. */
  failure: number | null;
  reload: () => void;
  /** Pull to refresh is going on. */
  refreshing: boolean;
  refresh: () => void;
  setData: Dispatch<SetStateAction<T | null>>;
}

/**
 * Loads data for a screen, again each time the student comes back to it. What is on screen stays while it reloads.
 * Wrap `load` in useCallback; a new function loads again, and late answers to an old one are dropped.
 */
export function useLoad<T>(load: () => Promise<T>): Loaded<T> {
  const [data, setData] = useState<T | null>(null);
  const [failure, setFailure] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const turn = useRef(0);

  const run = useCallback(async () => {
    const mine = ++turn.current;
    try {
      const next = await load();
      if (mine !== turn.current) return;
      setData(next);
      setFailure(null);
    } catch (reason) {
      if (mine === turn.current) setFailure((reason as { response?: { status?: number } })?.response?.status ?? 0);
    } finally {
      if (mine === turn.current) setRefreshing(false);
    }
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      void run();
    }, [run])
  );
  useEffect(() => () => void turn.current++, []);

  const reload = useCallback(() => {
    setFailure(null);
    void run();
  }, [run]);
  const refresh = useCallback(() => {
    setRefreshing(true);
    void run();
  }, [run]);

  return { data, failure, reload, refreshing, refresh, setData };
}
