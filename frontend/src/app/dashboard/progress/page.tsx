'use client';

import React, { useCallback } from 'react';
import Link from 'next/link';
import { progressApi } from '@/lib/api';
import { Course, ProgressStats, Topic, UserProgress } from '@/lib/types';
import { useLoad } from '@/lib/useLoad';
import { CourseRow } from '@/components/app/Course';
import Page from '@/components/app/Page';
import { EmptyState, ErrorState, Skeleton } from '@/components/app/States';

type Started = UserProgress & { course: Course };

const days = (count: number) => `${count} ${count === 1 ? 'day' : 'days'}`;

export default function ProgressPage() {
  const { data, failure, reload } = useLoad(
    useCallback(async () => {
      const [stats, unfinished] = await Promise.all([progressApi.stats(), progressApi.continueStudying()]);
      return {
        stats: stats.data.data as ProgressStats,
        courses: ((unfinished.data.data ?? []) as UserProgress[]).filter((item): item is Started => typeof item.course === 'object' && Boolean(item.course?._id) && item.course.isPublished !== false),
      };
    }, [])
  );

  const stats = data?.stats;
  const facts = stats
    ? [
        { label: 'Streak', value: days(stats.streak), note: `Longest: ${days(stats.longestStreak)}` },
        { label: 'XP earned', value: (stats.totalXp ?? 0).toLocaleString('en-NG'), note: 'From lessons and chapter tests' },
        { label: 'Tests taken', value: String(stats.totalSessions), note: stats.totalSessions ? `${stats.avgAccuracy}% of answers correct` : 'Each chapter ends with one' },
      ]
    : [];

  return (
    <Page title="Your progress" action={<Link href="/dashboard/leaderboard" className="btn btn-outline">Leaderboard</Link>}>
      {failure !== null ? (
        <ErrorState onRetry={reload} />
      ) : !data ? (
        <div role="status" className="grid gap-4">
          <span className="sr-only">Loading your progress</span>
          <Skeleton className="h-28" />
          <Skeleton className="h-52" />
        </div>
      ) : (
        <>
          <dl className="grid border-y [--rule:var(--ink-900)] sm:grid-cols-3">
            {facts.map((fact) => (
              <div key={fact.label} className="py-5 max-sm:border-b max-sm:last:border-0 max-sm:[--rule:var(--line)] sm:border-l sm:pl-6 sm:first:border-0 sm:first:pl-0">
                <dt className="font-semibold text-(--ink-900)">{fact.label}</dt>
                <dd className="mt-1 font-headline text-4xl font-bold text-(--ink-900) tabular-nums">{fact.value}</dd>
                <dd className="mt-1">{fact.note}</dd>
              </div>
            ))}
          </dl>
          <section aria-labelledby="open-courses" className="mt-14">
            {data.courses.length ? (
              <>
                <h2 id="open-courses" className="font-headline text-2xl font-bold tracking-tight text-(--ink-900) sm:text-3xl">
                  Courses in progress
                </h2>
                <div className="mt-3 border-t">
                  {data.courses.map((item) => (
                    <CourseRow
                      key={item._id}
                      course={item.course}
                      percent={item.percentCompleted ?? 0}
                      detail={typeof item.lastTopic === 'object' && item.lastTopic ? `Last opened: ${(item.lastTopic as Topic).title}` : undefined}
                    />
                  ))}
                </div>
              </>
            ) : (
              <EmptyState
                title="No course in progress"
                action={
                  <Link href="/dashboard/courses" className="btn btn-gold">
                    Choose a course
                  </Link>
                }
              >
                Open a lesson and the course shows up here with how far you have gone.
              </EmptyState>
            )}
          </section>
        </>
      )}
    </Page>
  );
}
