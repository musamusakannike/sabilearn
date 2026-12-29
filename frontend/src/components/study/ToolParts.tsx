'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { StudyToolAllowance } from '@/lib/api';
import { formatDate } from '@/lib/time';
import { AiHistoryItem } from '@/lib/types';
import { useConfirm } from '@/components/app/Dialog';
import Prose from '@/components/app/Prose';
import { useStudyTool } from './useStudyTool';

type Tool = ReturnType<typeof useStudyTool>;

export function ToolAllowance({ allowance }: { allowance: StudyToolAllowance | null }) {
  if (!allowance) return null;
  const { remaining, limit, isSubscribed } = allowance;
  return (
    <div className="flex flex-wrap items-center gap-x-4">
      <p className={remaining === 0 ? 'font-semibold text-(--danger-text)' : ''}>
      {remaining === 0 ? `You have used all ${limit} for today. You get more tomorrow.` : `${remaining} of ${limit} left today, shared by Summarise and Ask.`}
      </p>
      {!isSubscribed && (
        <Link href="/dashboard/subscribe" className="text-link inline-flex min-h-11 items-center">
          Get 50 a day
        </Link>
      )}
    </div>
  );
}

/** Long text with a count that appears only when it is close to the limit. */
export function NotesField({ label, value, onChange, max, rows, hint, id }: { label: string; value: string; onChange: (value: string) => void; max: number; rows: number; hint?: string; id: string }) {
  const over = value.length > max;
  const note = value.length > max * 0.8 ? `${value.length.toLocaleString()} of ${max.toLocaleString()} characters${over ? '. Remove some to continue.' : ''}` : hint;
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-semibold text-(--ink-900)">
        {label}
      </label>
      <textarea id={id} value={value} rows={rows} onChange={(event) => onChange(event.target.value)} aria-invalid={over || undefined} aria-describedby={note ? `${id}-note` : undefined} className="field" />
      {note && (
        <p id={`${id}-note`} className={`mt-1.5 text-sm ${over ? 'font-semibold text-(--danger-text)' : 'text-(--ink-700)'}`}>
          {note}
        </p>
      )}
    </div>
  );
}

export function ToolAnswer({ tool, title }: { tool: Tool; title: string }) {
  const { answer, writing, error } = tool;
  const [copied, setCopied] = useState(false);
  const section = useRef<HTMLElement>(null);
  const shown = Boolean(answer || writing || error);

  useEffect(() => {
    if (shown) section.current?.scrollIntoView({ block: 'nearest' });
  }, [shown, tool.prompt]);

  if (!shown) return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(answer);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Your browser did not allow copying. Select the text and copy it.');
    }
  };

  return (
    <section ref={section} aria-labelledby="answer-title" aria-busy={writing} className="mt-12 scroll-mt-6 border-t pt-6 [--rule:var(--ink-900)]">
      <h2 id="answer-title" className="font-headline text-2xl sm:text-3xl leading-tight font-bold wrap-anywhere text-(--ink-900)">
        {title}
      </h2>
      {answer && <Prose className="mt-5 text-lg leading-relaxed">{answer}</Prose>}
      {error && (
        <p role="alert" className="mt-4 font-semibold text-(--danger-text)">
          {error}
        </p>
      )}
      <p role="status" className="mt-4 text-sm">
        {writing ? 'Writing' : !error && 'AI can be wrong. Check anything important against your notes.'}
      </p>
      {!writing && !error && (
        <button type="button" onClick={copy} className="btn btn-outline mt-4">
          {copied ? 'Copied' : 'Copy the text'}
        </button>
      )}
    </section>
  );
}

const firstLine = (item: AiHistoryItem) => item.prompt.trim().split('\n')[0].slice(0, 160);

export function ToolHistory({ tool, title }: { tool: Tool; title: string }) {
  const [confirm, confirmDialog] = useConfirm();
  if (!tool.history.length) return null;

  const remove = async (item: AiHistoryItem) => {
    if (!(await confirm({ title: 'Delete this?', body: firstLine(item), confirmLabel: 'Delete', danger: true }))) return;
    try {
      await tool.remove(item._id);
    } catch {
      toast.error('It was not deleted. Please try again.');
    }
  };

  return (
    <section aria-labelledby="earlier-title" className="mt-16">
      <h2 id="earlier-title" className="font-headline text-2xl font-bold text-(--ink-900)">
        {title}
      </h2>
      <ul className="mt-3 border-t">
        {tool.history.map((item) => (
          <li key={item._id} className="flex items-center gap-2 border-b">
            <button type="button" onClick={() => tool.open(item)} className="min-h-14 min-w-0 flex-1 py-3 text-left hover:underline">
              <span className="block truncate font-semibold text-(--ink-900)">{firstLine(item)}</span>
              <span className="block text-sm">{formatDate(item.createdAt)}</span>
            </button>
            <button type="button" onClick={() => remove(item)} aria-label={`Delete: ${firstLine(item)}`} className="icon-btn">
              <Trash2 className="size-5" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      {confirmDialog}
    </section>
  );
}
