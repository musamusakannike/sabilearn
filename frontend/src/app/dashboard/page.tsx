'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { chapterApi, courseApi, leaderboardApi, progressApi } from '@/lib/api';
import { Chapter, Course, LeaderboardUser, Topic, UserProgress } from '@/lib/types';
import { findNextStep, NextStep } from '@/lib/course-path';
import { useAuthStore } from '@/store/auth.store';
import Page from '@/components/app/Page';
import { CourseCard, CourseRow } from '@/components/app/Course';
import { ErrorState, Skeleton } from '@/components/app/States';
import { NextUp, UseYourNotes } from '@/components/home/NextUp';
import WeekBoard from '@/components/home/WeekBoard';
import { LizardReading } from '@/components/landing/art/Lizard';

type Started = UserProgress & { course: Course };

interface HomeData {
  started: Started[];
  total: number;
  step: NextStep | null;
  people: LeaderboardUser[];
  suggestions: Course[];
}

const greeting = (hour: number) => (hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening');

async function loadHome(): Promise<HomeData> {
  const board = leaderboardApi.get('1w').catch(() => null);
  const { resumptionCards = [], totalUnfinished = 0 } = (await progressApi.dashboardResumption()).data.data as { resumptionCards: UserProgress[]; totalUnfinished: number };
  const started = resumptionCards.filter((item): item is Started => typeof item.course === 'object' && Boolean(item.course?._id));
  const [chapters, suggestions, people] = await Promise.all([
    started[0] ? chapterApi.byCourse(started[0].course._id).catch(() => null) : null,
    started[0] ? null : courseApi.list({ limit: 3 }).catch(() => null),
    board,
  ]);
  return {
    started,
    total: totalUnfinished,
    step: findNextStep((chapters?.data.data as Chapter[]) ?? []),
    people: people?.data.data ?? [],
    suggestions: suggestions?.data.data ?? [],
  };
}

export default function DashboardHome() {
  const user = useAuthStore((state) => state.user);
  const [data, setData] = useState<HomeData | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    loadHome()
      .then((next) => {
        setData(next);
        setFailed(false);
      })
      .catch(() => setFailed(true));
  }, []);
  useEffect(load, [load]);

  const firstName = user?.firstName?.trim() || user?.name?.split(' ')[0];
  const hello = `${greeting(new Date().getHours())}${firstName ? `, ${firstName}` : ''}`;
  const lead = data?.started[0];
  const others = data?.started.slice(1) ?? [];

  return (
    <Page title={hello}>
      {failed ? (
        <ErrorState onRetry={load} />
      ) : !data ? (
        <div role="status" className="grid grid-cols-1 gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
          <span className="sr-only">Loading your lessons</span>
          <Skeleton className="h-80 rounded-md" />
          <Skeleton className="h-60" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-16">
          <div className="grid grid-cols-1 gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
            {lead ? <NextUp course={lead.course} percent={lead.percentCompleted ?? 0} step={data.step} /> : <FirstDay />}
            {data.people.length > 0 && <WeekBoard people={data.people} myId={user?.id || user?._id} />}
          </div>

          {!lead && data.suggestions.length > 0 && (
            <section aria-labelledby="start-title">
              <h2 id="start-title" className="font-headline text-2xl sm:text-3xl font-bold tracking-tight text-(--ink-900)">
                Good places to start
              </h2>
              <div className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                {data.suggestions.map((course) => (
                  <CourseCard key={course._id} course={course} />
                ))}
              </div>
            </section>
          )}

          <UseYourNotes />

          {others.length > 0 && (
            <section aria-labelledby="others-title">
              <h2 id="others-title" className="font-headline text-2xl sm:text-3xl font-bold tracking-tight text-(--ink-900)">
                Also in progress
              </h2>
              <div className={`mt-3 border-t ${others.length > 1 ? 'lg:grid lg:grid-cols-2 lg:gap-x-12' : ''}`}>
                {others.map((item) => (
                  <CourseRow
                    key={item._id}
                    course={item.course}
                    percent={item.percentCompleted ?? 0}
                    detail={typeof item.lastTopic === 'object' && item.lastTopic ? `Last opened: ${(item.lastTopic as Topic).title}` : undefined}
                  />
                ))}
              </div>
              {data.total > data.started.length && (
                <p className="mt-4">
                  You have {data.total} unfinished courses.{' '}
                  <Link href="/dashboard/courses" className="font-semibold text-(--ink-900) underline underline-offset-4">
                    See the courses
                  </Link>
                </p>
              )}
            </section>
          )}
        </div>
      )}
    </Page>
  );
}

function FirstDay() {
  return (
    <section aria-label="Pick your first course" className="on-violet grid-paper relative overflow-hidden rounded-md bg-(--brand-violet) p-6 pb-52 text-white sm:p-8 sm:pr-64">
      <h2 className="font-headline text-[clamp(1.75rem,4vw,2.5rem)] leading-[1.08] font-extrabold tracking-[-0.03em]">What are you studying first?</h2>
      <p className="mt-3 max-w-[42ch] text-lg">Pick a course for your classes, or one that teaches you a tech skill. You can do both.</p>
      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <Link href="/dashboard/courses?track=academic" className="btn btn-gold">
          School courses
        </Link>
        <Link href="/dashboard/courses?track=tech" className="btn border-[1.5px] text-white [--rule:#fff] hover:bg-(--brand-violet-600)">
          Tech courses
        </Link>
      </div>
      <LizardReading body="var(--ink-900)" className="absolute right-4 -bottom-6 w-48 sm:w-60" />
    </section>
  );
}
