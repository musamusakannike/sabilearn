'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, ChevronDown, Lock } from 'lucide-react';
import { progressApi } from '@/lib/api';
import { hasTest, lessonHref, NextStep, plainTitle, testHref, topicsDone } from '@/lib/course-path';
import { Chapter, Topic } from '@/lib/types';

/** Remembers which lesson was opened. Skipped for the current lesson, because saving again would send the student back to step 1. */
export function markOpened(courseId: string, chapterId: string, topic: Topic) {
  if (topic.inProgress) return;
  progressApi.savePosition({ courseId, chapterId, topicId: topic._id, contentIndex: 0 }).catch(() => {});
}

interface ChapterListProps {
  courseId: string;
  chapters: Chapter[];
  next: NextStep | null;
  hasAccess: boolean;
  onLocked: () => void;
}

/** The course as a contents page. The chapter to continue starts open. */
export default function ChapterList({ courseId, chapters, next, hasAccess, onLocked }: ChapterListProps) {
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const startOpen = next?.chapter._id ?? chapters[0]?._id;

  return (
    <ol className="border-t-2 [--rule:var(--ink-900)]">
      {chapters.map((chapter, index) => {
        const open = toggled[chapter._id] ?? chapter._id === startOpen;
        const topics = chapter.topics ?? [];
        const done = topics.filter((topic) => topic.isCompleted).length;
        const locked = chapter.status === 'locked';
        const complete = chapter.status === 'completed';
        const state = !topics.length
          ? 'No lessons yet'
          : complete
            ? 'Finished'
            : locked && hasAccess
              ? `Opens after chapter ${index}`
              : done
                ? `${done} of ${topics.length} lessons done`
                : `${topics.length} ${topics.length === 1 ? 'lesson' : 'lessons'}${hasTest(chapter) ? ' and a test' : ''}`;
        return (
          <li key={chapter._id} className="border-b [--rule:var(--line)]">
            <h3 style={{ letterSpacing: 0 }}>
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setToggled({ ...toggled, [chapter._id]: !open })}
                className="flex w-full items-center gap-4 py-5 text-left hover:bg-(--surface-sunken)"
              >
                <span className="w-9 shrink-0 self-start font-headline text-3xl leading-8 font-extrabold text-(--ink-900)">{index + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-headline text-xl leading-snug font-bold tracking-tight text-(--ink-900)">{plainTitle(chapter.title)}</span>
                  <span className="mt-1 flex items-center gap-1.5 font-text text-base font-normal text-(--ink-700)">
                    {complete && <Check className="size-4 text-(--ink-900)" strokeWidth={3} aria-hidden />}
                    {locked && hasAccess && <Lock className="size-4" aria-hidden />}
                    {state}
                  </span>
                </span>
                <ChevronDown className={`mr-2 size-5 shrink-0 text-(--ink-900) transition-transform duration-150 ${open ? 'rotate-180' : ''}`} aria-hidden />
              </button>
            </h3>
            {open && (
              <div className="pb-5 pl-0 sm:pl-13">
                {chapter.description && <p className="mb-3 max-w-[65ch]">{chapter.description}</p>}
                <ul>
                  {topics.map((topic) => (
                    <li key={topic._id}>
                      <Row
                        title={topic.title}
                        xp={topic.xp || 50}
                        done={Boolean(topic.isCompleted)}
                        current={next?.kind === 'lesson' && next.topic._id === topic._id}
                        locked={!topic.isUnlocked}
                        lockedNote="Finish the lesson before it first"
                        href={lessonHref(courseId, topic._id)}
                        onOpen={() => markOpened(courseId, chapter._id, topic)}
                        onPaywall={hasAccess ? undefined : onLocked}
                      />
                    </li>
                  ))}
                  {hasTest(chapter) && (
                    <li>
                      <Row
                        title="Chapter test"
                        note={`${chapter.exercise!.questions.length} questions`}
                        xp={chapter.exercise!.questions.reduce((sum, question) => sum + (question.xp || 20), 0)}
                        done={Boolean(chapter.isAssessmentPassed)}
                        current={next?.kind === 'test' && next.chapter._id === chapter._id}
                        locked={locked}
                        lockedNote={`Opens after chapter ${index}`}
                        advice={!locked && !topicsDone(chapter) && !chapter.isAssessmentPassed ? 'Best after the lessons' : undefined}
                        href={testHref(courseId, chapter._id)}
                        onPaywall={hasAccess ? undefined : onLocked}
                      />
                    </li>
                  )}
                </ul>
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

interface RowProps {
  title: string;
  note?: string;
  advice?: string;
  xp: number;
  done: boolean;
  current: boolean;
  locked: boolean;
  lockedNote: string;
  href: string;
  onOpen?: () => void;
  onPaywall?: () => void;
}

function Row({ title, note, advice, xp, done, current, locked, lockedNote, href, onOpen, onPaywall }: RowProps) {
  const body = (
    <>
      <span
        aria-hidden="true"
        className={`grid size-6 shrink-0 place-items-center rounded-full ${
          done ? 'bg-(--ink-900) text-white' : current ? 'bg-(--brand-violet)' : 'border-[1.5px] [--rule:var(--ink-500)]'
        }`}
      >
        {done ? <Check className="size-3.5" strokeWidth={3.5} /> : locked || onPaywall ? <Lock className="size-3" /> : null}
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block ${current ? 'font-bold' : 'font-medium'} ${locked && !onPaywall ? '' : 'text-(--ink-900)'}`}>
          {title}
          {done && <span className="sr-only"> (done)</span>}
        </span>
        {(note || advice || (locked && !onPaywall)) && (
          <span className="block text-sm">{[note, locked && !onPaywall ? lockedNote : advice].filter(Boolean).join('. ')}</span>
        )}
      </span>
      <span className="shrink-0 text-sm">{xp} XP</span>
    </>
  );
  const className = `flex min-h-12 w-full items-center gap-3 rounded px-2 py-2 text-left ${current ? 'bg-(--brand-violet-100)' : ''}`;
  if (onPaywall) {
    return (
      <button type="button" onClick={onPaywall} className={`${className} hover:bg-(--surface-sunken)`}>
        {body}
      </button>
    );
  }
  if (locked) return <div className={className}>{body}</div>;
  return (
    <Link href={href} prefetch={false} onClick={onOpen} aria-current={current ? 'step' : undefined} className={`${className} ${current ? '' : 'hover:bg-(--surface-sunken)'}`}>
      {body}
    </Link>
  );
}
