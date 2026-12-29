'use client';

import React, { useCallback, useState } from 'react';
import Link from 'next/link';
import { leaderboardApi } from '@/lib/api';
import { LeaderboardUser } from '@/lib/types';
import { useLoad } from '@/lib/useLoad';
import { useAuthStore } from '@/store/auth.store';
import Page from '@/components/app/Page';
import { EmptyState, ErrorState, LoadingRows } from '@/components/app/States';
import Tabs from '@/components/app/Tabs';
import { BoardRow } from '@/components/home/WeekBoard';

type Timeframe = '24h' | '3d' | '1w' | '1m';

const PERIODS: Array<{ value: Timeframe; label: string }> = [
  { value: '24h', label: '24 hours' },
  { value: '3d', label: '3 days' },
  { value: '1w', label: '7 days' },
  { value: '1m', label: '30 days' },
];

export default function LeaderboardPage() {
  const [timeframe, setTimeframe] = useState<Timeframe>('1w');
  return (
    <Page narrow title="Leaderboard" intro="XP comes from finishing lessons and passing chapter tests.">
      <Tabs label="Time period" value={timeframe} onChange={setTimeframe} items={PERIODS} />
      <Board key={timeframe} timeframe={timeframe} />
    </Page>
  );
}

function Board({ timeframe }: { timeframe: Timeframe }) {
  const user = useAuthStore((state) => state.user);
  const { data: people, failure, reload } = useLoad(
    useCallback(async () => (((await leaderboardApi.get(timeframe)).data.data ?? []) as LeaderboardUser[]).filter((person) => person.periodXp > 0), [timeframe])
  );

  if (failure !== null) return <div className="mt-6"><ErrorState onRetry={reload} /></div>;
  if (!people) return <LoadingRows rows={6} label="Loading the leaderboard" />;

  const lesson = (
    <Link href="/dashboard/courses" className="btn btn-gold">
      Go to courses
    </Link>
  );
  if (!people.length) {
    return (
      <EmptyState title="Nobody is on the list yet" action={lesson}>
        Finish a lesson and you will be first.
      </EmptyState>
    );
  }

  const myId = user?.id || user?._id;
  const mine = people.findIndex((person) => person._id === myId);
  return (
    <>
      <p className="py-4 text-(--ink-900)">
        {mine >= 0 ? (
          <strong className="font-semibold">You are number {mine + 1}.</strong>
        ) : (
          'You are not on this list yet. Finish a lesson to earn XP.'
        )}
      </p>
      <ol className="border-t [--rule:var(--ink-900)]">
        {people.map((person, index) => (
          <BoardRow key={person._id} person={person} rank={index + 1} you={index === mine} />
        ))}
      </ol>
    </>
  );
}
