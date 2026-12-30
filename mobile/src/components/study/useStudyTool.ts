import { useCallback, useEffect, useRef, useState } from 'react';
import { aiApi, studyToolsApi, type StudyToolAllowance } from '@/lib/api';
import { errorMessage, ReadableError } from '@/lib/person';
import type { AiHistoryItem } from '@/lib/types';

export type ToolKind = 'summarize' | 'qa';

/** Used until the server says otherwise. It checks the length again. */
const DEFAULT_MAX_NOTES = 30_000;
const DEFAULT_MAX_QUESTION = 2_000;

/** One answer at a time, written out as it arrives, plus what was asked before. Same as the website's. */
export function useStudyTool(kind: ToolKind) {
  const [allowance, setAllowance] = useState<StudyToolAllowance | null>(null);
  const [history, setHistory] = useState<AiHistoryItem[]>([]);
  const [prompt, setPrompt] = useState('');
  const [answer, setAnswer] = useState('');
  const [writing, setWriting] = useState(false);
  const [error, setError] = useState('');
  const controller = useRef<AbortController | null>(null);

  const loadHistory = useCallback(
    () =>
      aiApi
        .history({ type: kind, limit: 20 })
        .then((res) => setHistory(res.data.data ?? []))
        .catch(() => {}),
    [kind]
  );

  useEffect(() => {
    studyToolsApi.allowance().then(setAllowance, () => {});
    void loadHistory();
    return () => controller.current?.abort();
  }, [loadHistory]);

  const run = async (text: string, context = '') => {
    controller.current?.abort();
    const current = new AbortController();
    controller.current = current;
    setPrompt(text);
    setAnswer('');
    setError('');
    setWriting(true);
    const onChunk = (chunk: string) => {
      if (controller.current === current) setAnswer((previous) => previous + chunk);
    };
    try {
      const { end } = kind === 'summarize' ? await studyToolsApi.summarize(text, onChunk, current.signal) : await studyToolsApi.ask(text, context, onChunk, current.signal);
      if (!end) throw new ReadableError('The answer was cut off. Please try again.');
      if (end.allowance) setAllowance((previous) => ({ ...previous, ...end.allowance! }));
      void loadHistory();
    } catch (reason) {
      if (current.signal.aborted) return;
      setError(errorMessage(reason, 'The answer did not come through. Please try again.'));
      studyToolsApi.allowance().then(setAllowance, () => {});
    } finally {
      if (controller.current === current) setWriting(false);
    }
  };

  const open = (item: AiHistoryItem) => {
    controller.current?.abort();
    setWriting(false);
    setError('');
    setPrompt(item.prompt);
    setAnswer(typeof item.result === 'string' ? item.result : '');
  };

  const remove = async (id: string) => {
    await aiApi.deleteHistory(id);
    setHistory((items) => items.filter((item) => item._id !== id));
  };

  return {
    allowance,
    maxNotes: allowance?.maxNotesLength ?? DEFAULT_MAX_NOTES,
    maxQuestion: allowance?.maxQuestionLength ?? DEFAULT_MAX_QUESTION,
    usedUp: allowance?.remaining === 0,
    history,
    prompt,
    answer,
    writing,
    error,
    run,
    open,
    remove,
  };
}
