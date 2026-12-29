import React from 'react';
import Link from 'next/link';
import { LeaderboardUser } from '@/lib/types';
import { displayName } from '@/lib/person';
import Avatar from '@/components/app/Avatar';

export function BoardRow({ person, rank, you }: { person: LeaderboardUser; rank: number; you: boolean }) {
  return (
    <li className={`flex min-h-14 items-center gap-3 border-b px-3 py-2 ${you ? 'bg-(--brand-violet) text-white' : 'text-(--ink-900)'}`}>
      <span className="w-8 shrink-0 font-headline text-lg font-bold">{rank}</span>
      <Avatar person={person} size={36} />
      <span className="min-w-0 flex-1 truncate font-medium">
        {displayName(person) || 'A student'}
        {you && ' (you)'}
      </span>
      <span className="shrink-0 font-semibold">{person.periodXp.toLocaleString('en-NG')} XP</span>
    </li>
  );
}

/** Top three of the last 7 days, plus the student's own row when they are lower down. */
export default function WeekBoard({ people, myId }: { people: LeaderboardUser[]; myId?: string }) {
  const mine = people.findIndex((person) => person._id === myId);
  return (
    <section aria-labelledby="board-title">
      <h2 id="board-title" className="font-headline text-2xl font-bold tracking-tight text-(--ink-900)">
        Last 7 days
      </h2>
      <ol className="mt-3 border-t">
        {people.slice(0, 3).map((person, index) => (
          <BoardRow key={person._id} person={person} rank={index + 1} you={index === mine} />
        ))}
        {mine > 2 && <BoardRow person={people[mine]} rank={mine + 1} you />}
      </ol>
      {mine < 0 && <p className="mt-3">Finish a lesson and your name goes on this list.</p>}
      <Link href="/dashboard/leaderboard" className="text-link mt-1 inline-flex min-h-11 items-center text-(--ink-900)">
        See the full leaderboard
      </Link>
    </section>
  );
}
