'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { clearPublicQuizProgress } from '@/utils/publicQuizStorage';

const COUNTS = [15, 30, 50, 100];

interface HubCourse {
  slug: string;
  code: string;
  title: string;
  institution: string;
  topics: Array<{ id: string; title: string; questions: number }>;
}

export default function PublicQuizHub({ course }: { course: HubCourse }) {
  const router = useRouter();
  const [picked, setPicked] = useState(() => course.topics.map((topic) => topic.id));
  const [count, setCount] = useState<number | 'all'>(30);

  const base = `/public-quizzes/${course.slug}`;
  const total = course.topics.reduce((sum, topic) => sum + topic.questions, 0);
  const available = course.topics.reduce((sum, topic) => sum + (picked.includes(topic.id) ? topic.questions : 0), 0);
  const everyTopic = picked.length === course.topics.length;
  const size = count === 'all' ? available : Math.min(count, available);

  // A new mix never resumes an old one with the same settings.
  const start = (event: React.FormEvent) => {
    event.preventDefault();
    if (!available) return;
    if (everyTopic && size === total) {
      clearPublicQuizProgress(course.slug, 'all');
      router.push(`${base}/all`);
    } else if (everyTopic) {
      clearPublicQuizProgress(course.slug, `random_${size}`);
      router.push(`${base}/random?count=${size}`);
    } else {
      const topics = course.topics.filter((topic) => picked.includes(topic.id)).map((topic) => topic.id).join(',');
      const wanted = count === 'all' ? 'all' : String(size);
      clearPublicQuizProgress(course.slug, `custom_${topics}_${wanted}`);
      router.push(`${base}/custom?topics=${encodeURIComponent(topics)}&count=${wanted}`);
    }
  };

  return (
    <>
      <h1 className="max-w-4xl font-headline text-[clamp(2.25rem,6vw,4.5rem)] leading-none font-extrabold tracking-[-0.04em] text-(--ink-900)">
        {course.code}
        <span className="mt-3 block text-[0.5em] leading-tight tracking-tight">{course.title}</span>
      </h1>
      <p className="mt-4 text-lg">
        {course.institution}. {total} questions.
      </p>
      <Link href={`${base}/all`} className="btn btn-gold mt-7">
        Start all {total} questions
      </Link>

      <div className="mt-16 grid gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <section aria-labelledby="by-topic">
          <h2 id="by-topic" className="font-headline text-2xl font-bold tracking-tight sm:text-3xl text-(--ink-900)">
            One topic at a time
          </h2>
          <ol className="mt-4 border-t-2 [--rule:var(--ink-900)]">
            {course.topics.map((topic, index) => (
              <li key={topic.id} className="border-b [--rule:var(--line)]">
                <Link href={`${base}/${topic.id}`} className="group flex items-baseline gap-4 py-4">
                  <span className="w-8 shrink-0 font-headline text-xl font-extrabold text-(--ink-900)">{index + 1}</span>
                  <span className="min-w-0 flex-1 text-lg font-semibold text-(--ink-900) decoration-2 underline-offset-4 group-hover:underline">{topic.title}</span>
                  <span className="shrink-0 max-sm:text-sm">{topic.questions} questions</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        <form onSubmit={start} aria-labelledby="mix" className="grid content-start gap-7">
          <h2 id="mix" className="font-headline text-2xl font-bold tracking-tight sm:text-3xl text-(--ink-900)">
            Mix your own quiz
          </h2>
          <fieldset>
            <legend className="font-semibold text-(--ink-900)">
              Topics
            </legend>
            <button type="button" onClick={() => setPicked(everyTopic ? [] : course.topics.map((topic) => topic.id))} className="text-link min-h-11">
              {everyTopic ? 'Clear all' : 'Pick all'}
            </button>
            {course.topics.map((topic) => (
              <label key={topic.id} className="flex min-h-11 cursor-pointer items-start gap-3 py-2 text-(--ink-900)">
                <input
                  type="checkbox"
                  checked={picked.includes(topic.id)}
                  onChange={() => setPicked(picked.includes(topic.id) ? picked.filter((id) => id !== topic.id) : [...picked, topic.id])}
                  className="mt-0.5 size-5 shrink-0 accent-(--brand-violet)"
                />
                {topic.title}
              </label>
            ))}
          </fieldset>
          <div>
            <label htmlFor="count" className="mb-2 block font-semibold text-(--ink-900)">
              How many questions
            </label>
            <select id="count" value={String(count)} onChange={(event) => setCount(event.target.value === 'all' ? 'all' : Number(event.target.value))} className="field">
              {COUNTS.filter((value) => value < total).map((value) => (
                <option key={value}>{value}</option>
              ))}
              <option value="all">As many as there are</option>
            </select>
          </div>
          <button type="submit" disabled={!available} className="btn btn-ink">
            {available ? `Start ${size} mixed questions` : 'Pick a topic first'}
          </button>
        </form>
      </div>
    </>
  );
}
