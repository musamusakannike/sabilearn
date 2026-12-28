'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Brain, Play, Trash2, Calendar, HelpCircle, RefreshCw } from 'lucide-react';
import { aiApi } from '@/lib/api';
import { AiHistoryItem } from '@/lib/types';
import StudyStudio from '@/components/study/StudyStudio';

export default function AIQuizHubPage() {
  const [historyItems, setHistoryItems] = useState<AiHistoryItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);

  const fetchHistory = useCallback(async () => {
    try {
      setLoadingHistory(true);
      setHistoryError(null);
      const res = await aiApi.history({ type: 'quiz', limit: 20 });
      if (res.data?.success) {
        setHistoryItems(res.data.data || []);
      } else {
        setHistoryError('Failed to load quiz history.');
      }
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setHistoryError(message || 'Error fetching quiz history.');
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch
    void fetchHistory();
  }, [fetchHistory]);

  const handleDeleteHistory = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this quiz history?')) return;

    try {
      await aiApi.deleteHistory(id);
      setHistoryItems((prev) => prev.filter((item) => item._id !== id));
    } catch {
      alert('Failed to delete quiz history.');
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-10 py-6">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Make a quiz from your notes</h1>
          <p className="mt-1 text-base text-(--ink-500)">Practise with questions on exactly what you are studying.</p>
        </div>
        <StudyStudio kind="quiz" />
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-foreground">Your quizzes</h2>
            <span className="rounded-full bg-(--surface-sunken) px-2.5 py-0.5 text-xs font-semibold text-(--ink-700)">
              {historyItems.length}
            </span>
          </div>
          <button
            onClick={fetchHistory}
            disabled={loadingHistory}
            className="flex items-center gap-1.5 text-xs font-medium text-(--ink-500) transition-colors hover:text-(--brand-violet)"
          >
            <RefreshCw className={`size-3.5 ${loadingHistory ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {loadingHistory ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-40 animate-pulse rounded-lg bg-(--surface-sunken)" />
            ))}
          </div>
        ) : historyError ? (
          <div className="space-y-2 rounded-lg border border-(--line) bg-(--surface-card) p-6 text-center text-(--ink-500)">
            <p className="text-sm text-(--danger)">{historyError}</p>
            <button onClick={fetchHistory} className="text-xs font-semibold text-(--brand-violet) underline">
              Try again
            </button>
          </div>
        ) : historyItems.length === 0 ? (
          <div className="space-y-3 rounded-xl border border-(--line) bg-(--surface-card) p-10 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-(--brand-violet-100) text-(--brand-violet)">
              <Brain className="size-6" />
            </div>
            <h3 className="text-base font-semibold text-foreground">No quizzes yet</h3>
            <p className="mx-auto max-w-sm text-sm text-(--ink-500)">
              Quizzes you make will be kept here to retake any time.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {historyItems.map((item) => {
              const questionCount = Array.isArray(item.result)
                ? item.result.length
                : (item.metadata as { count?: number } | undefined)?.count || 0;
              const formattedDate = new Date(item.createdAt).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              });

              return (
                <div
                  key={item._id}
                  className="group relative flex flex-col justify-between rounded-lg border border-(--line) bg-(--surface-card) p-5 transition-all hover:border-(--brand-violet) hover:shadow-(--shadow-md)"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                    <h3 className="line-clamp-2 text-base font-bold text-foreground transition-colors group-hover:text-(--brand-violet)">
                      {item.title || `Quiz: ${item.prompt}`}
                    </h3>
                      <button
                        onClick={(e) => handleDeleteHistory(item._id, e)}
                        className="rounded-md p-1 text-(--ink-300) transition-colors hover:text-(--danger)"
                        title="Delete quiz"
                        aria-label="Delete quiz"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-(--ink-500)">
                      <div className="flex items-center gap-1">
                        <HelpCircle className="size-3.5" />
                        <span>{questionCount} questions</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="size-3.5" />
                        <span>{formattedDate}</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-end border-t border-(--line) pt-4">
                    <Link
                      href={`/dashboard/ai/quiz/${item._id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-(--brand-violet)"
                    >
                      <Play className="size-3.5 fill-current" />
                      Take quiz
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
