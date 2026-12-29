'use client';

import React, { useCallback } from 'react';
import Link from 'next/link';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { aiApi } from '@/lib/api';
import { formatDate } from '@/lib/time';
import { AiHistoryItem } from '@/lib/types';
import { useLoad } from '@/lib/useLoad';
import { useConfirm } from '@/components/app/Dialog';
import Page from '@/components/app/Page';
import { ErrorState, LoadingRows } from '@/components/app/States';
import StudyStudio from '@/components/study/StudyStudio';

const questionCount = (item: AiHistoryItem) => (Array.isArray(item.result) ? item.result.length : Number(item.metadata?.count) || 0);

export default function QuizzesPage() {
  const { data: quizzes, failure, reload, setData } = useLoad(
    useCallback(async () => (await aiApi.history({ type: 'quiz', limit: 20 })).data.data as AiHistoryItem[], [])
  );
  const [confirm, confirmDialog] = useConfirm();

  const remove = async (quiz: AiHistoryItem) => {
    if (!(await confirm({ title: 'Delete this quiz?', body: quiz.title, confirmLabel: 'Delete quiz', danger: true }))) return;
    try {
      await aiApi.deleteHistory(quiz._id);
      setData((list) => list?.filter((item) => item._id !== quiz._id) ?? null);
    } catch {
      toast.error('The quiz was not deleted. Please try again.');
    }
  };

  return (
    <Page
      title="Quizzes"
      intro="Practise with questions on exactly what you are studying."
      action={
        <Link href="/public-quizzes" className="btn btn-outline">
          Ready-made quizzes
        </Link>
      }
    >
      <div className="grid grid-cols-1 gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <section aria-labelledby="make-title">
          <h2 id="make-title" className="font-headline text-2xl sm:text-3xl font-bold tracking-tight text-(--ink-900)">
            Make one from your notes
          </h2>
          <div className="mt-4">
            <StudyStudio kind="quiz" />
          </div>
        </section>
        <section aria-labelledby="yours-title" className={quizzes?.length ? 'max-lg:order-first' : undefined}>
          <h2 id="yours-title" className="font-headline text-2xl sm:text-3xl font-bold tracking-tight text-(--ink-900)">
            Your quizzes
          </h2>
          {failure !== null ? (
            <div className="mt-4">
              <ErrorState onRetry={reload} />
            </div>
          ) : !quizzes ? (
            <LoadingRows label="Loading your quizzes" />
          ) : quizzes.length === 0 ? (
            <p className="mt-3">Quizzes you make are kept here, so you can take them again.</p>
          ) : (
            <ul className="mt-4 border-t [--rule:var(--ink-900)] max-lg:max-h-72 max-lg:overflow-y-auto">
              {quizzes.map((quiz) => (
                <li key={quiz._id} className="flex items-center gap-2 border-b [--rule:var(--line)]">
                  <Link href={`/dashboard/ai/quiz/${quiz._id}`} className="group min-w-0 flex-1 py-3.5">
                    <span className="block font-semibold wrap-anywhere text-(--ink-900) underline-offset-4 group-hover:underline">{quiz.title || quiz.prompt}</span>
                    <span className="block text-sm">
                      {questionCount(quiz)} questions, {formatDate(quiz.createdAt)}
                    </span>
                  </Link>
                  <button type="button" onClick={() => remove(quiz)} aria-label={`Delete ${quiz.title}`} className="icon-btn">
                    <Trash2 className="size-5" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      {confirmDialog}
    </Page>
  );
}
