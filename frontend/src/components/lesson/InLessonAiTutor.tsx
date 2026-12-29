'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MessageCircleQuestion } from 'lucide-react';
import { streamAiExplain } from '@/lib/api';
import { errorMessage } from '@/lib/person';
import Dialog from '@/components/app/Dialog';
import Prose from '@/components/app/Prose';

type Mode = 'eli5' | 'analogy' | 'custom';

/** Help with the step on screen: a simpler version, an everyday comparison, or the student's own question. */
export default function InLessonAiTutor({ topicTitle, stepTitle, stepContent }: { topicTitle: string; stepTitle?: string; stepContent: string }) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [asked, setAsked] = useState('');
  const [answer, setAnswer] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState('');
  const last = useRef<{ mode: Mode; question?: string } | null>(null);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => () => controller.current?.abort(), []);

  const ask = useCallback(
    async (mode: Mode, label: string, custom?: string) => {
      controller.current?.abort();
      const current = new AbortController();
      controller.current = current;
      last.current = { mode, question: custom };
      setAsked(label);
      setError('');
      setAnswer('');
      setStreaming(true);
      try {
        await streamAiExplain({ mode, topicTitle, stepTitle, stepContent, question: custom }, (chunk) => {
          if (controller.current === current) setAnswer((text) => text + chunk);
        }, current.signal);
      } catch (reason) {
        if (!current.signal.aborted) setError(errorMessage(reason, 'The answer did not come through. Please try again.'));
      } finally {
        if (controller.current === current) setStreaming(false);
      }
    },
    [topicTitle, stepTitle, stepContent]
  );

  const close = () => {
    controller.current?.abort();
    setStreaming(false);
    setOpen(false);
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const text = question.trim();
    if (!text || streaming) return;
    setQuestion('');
    void ask('custom', text, text);
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn btn-outline btn-compact shrink-0" aria-haspopup="dialog">
        <MessageCircleQuestion className="size-5" aria-hidden />
        <span className="max-sm:sr-only">Get help</span>
      </button>
      <Dialog
        open={open}
        onClose={close}
        title="Help with this step"
        description={stepTitle || topicTitle}
        variant="side"
        footer={
          <form onSubmit={submit} className="grid w-full gap-2">
            <label htmlFor="tutor-question" className="font-semibold text-(--ink-900)">
              Ask your own question
            </label>
            <div className="flex gap-2">
              <input id="tutor-question" value={question} onChange={(event) => setQuestion(event.target.value)} className="field min-w-0 flex-1" autoComplete="off" />
              <button type="submit" disabled={!question.trim() || streaming} className="btn btn-gold shrink-0">
                Ask
              </button>
            </div>
          </form>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <button type="button" disabled={streaming} onClick={() => ask('eli5', 'Explain it more simply')} className="btn btn-outline">
            Explain it more simply
          </button>
          <button type="button" disabled={streaming} onClick={() => ask('analogy', 'Compare it to everyday life')} className="btn btn-outline">
            Compare it to everyday life
          </button>
        </div>
        {asked && (
          <section aria-busy={streaming} className="mt-7">
            <h3 className="rounded bg-(--brand-violet-100) px-4 py-3 font-semibold text-(--ink-900)">{asked}</h3>
            {error ? (
              <div role="alert" className="mt-4">
                <p className="font-semibold text-(--danger-text)">{error}</p>
                <button type="button" onClick={() => last.current && ask(last.current.mode, asked, last.current.question)} className="btn btn-outline mt-4">
                  Try again
                </button>
              </div>
            ) : (
              <>
                {answer && <Prose className="mt-4">{answer}</Prose>}
                <p role="status" className="mt-4 text-sm text-(--ink-700)">
                  {streaming ? 'Writing' : 'AI can be wrong. Check anything important against the lesson.'}
                </p>
              </>
            )}
          </section>
        )}
      </Dialog>
    </>
  );
}
