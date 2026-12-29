'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Tabs from '@/components/app/Tabs';

export interface CatalogCourseSummary {
  slug: string;
  code: string;
  level: number;
  title: string;
  topics: number;
  questions: number;
}

export default function PublicQuizzesCatalog({ courses }: { courses: CatalogCourseSummary[] }) {
  const levels = [...new Set(courses.map((course) => course.level))].sort();
  const [level, setLevel] = useState('all');
  const shown = courses.filter((course) => level === 'all' || String(course.level) === level);

  return (
    <div className="mt-10">
      {levels.length > 1 && <Tabs label="Level" value={level} onChange={setLevel} items={[{ value: 'all', label: 'All levels' }, ...levels.map((value) => ({ value: String(value), label: `${value} level` }))]} />}
      <ul>
        {shown.map((course) => (
          <li key={course.slug} className="border-b">
            <Link href={`/public-quizzes/${course.slug}`} className="group grid gap-x-8 gap-y-1 py-6 sm:py-8 lg:grid-cols-[19rem_minmax(0,1fr)_auto] lg:items-baseline">
              <span className="font-headline text-3xl font-extrabold tracking-tight text-(--ink-900) sm:text-4xl">{course.code}</span>
              <span className="text-xl font-semibold text-(--ink-900) decoration-2 underline-offset-4 group-hover:underline">{course.title}</span>
              <span>
                {course.questions} questions, {course.topics} topics
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
