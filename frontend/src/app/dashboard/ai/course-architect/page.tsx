'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import StudyStudio from '@/components/study/StudyStudio';

export default function GenerateCoursePage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 py-6">
      <div>
        <Link href="/dashboard" className="mb-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-(--ink-500) hover:text-foreground">
          <ArrowLeft className="size-4" aria-hidden /> Dashboard
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Make a course from your notes</h1>
        <p className="mt-1 text-base text-(--ink-500)">Lessons to read, with a quiz in each one.</p>
      </div>
      <StudyStudio kind="course" />
    </div>
  );
}
