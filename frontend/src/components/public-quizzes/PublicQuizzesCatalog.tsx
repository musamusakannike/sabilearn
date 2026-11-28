'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Calculator, GraduationCap, Sparkles } from 'lucide-react';
import { CourseLevel } from '@/types/public-quiz';

export interface CatalogCourseSummary {
  slug: string;
  code: string;
  level: CourseLevel;
  title: string;
  institution: string;
  description: string;
  topicCount: number;
  questionCount: number;
  calcCount: number;
}

const LEVELS: CourseLevel[] = [100, 200, 300, 400];

export default function PublicQuizzesCatalog({
  courses,
}: {
  courses: CatalogCourseSummary[];
}) {
  const [selectedLevel, setSelectedLevel] = useState<'all' | CourseLevel>('all');

  const countByLevel = useMemo(() => {
    const counts: Record<CourseLevel, number> = { 100: 0, 200: 0, 300: 0, 400: 0 };
    for (const c of courses) {
      counts[c.level] = (counts[c.level] || 0) + 1;
    }
    return counts;
  }, [courses]);

  const filteredCourses = useMemo(
    () =>
      selectedLevel === 'all'
        ? courses
        : courses.filter((c) => c.level === selectedLevel),
    [courses, selectedLevel]
  );

  return (
    <main className="min-h-screen bg-[var(--surface-page)] pb-24">
      <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-gold-100)] px-3.5 py-1 text-xs font-bold text-[var(--ink-900)]">
            <Sparkles className="h-3.5 w-3.5" /> Free Practice Hub
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--ink-900)] sm:text-5xl">
            Public Course Quizzes
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[var(--ink-700)]">
            No sign-up needed. Filter by your level and pick a course to drill exam-style MCQs with instant feedback and worked LaTeX explanations.
          </p>
        </div>

        {/* Level Filter Bar */}
        <div className="mt-7 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSelectedLevel('all')}
            className={`rounded-xl border-2 px-4 py-2 text-sm font-bold transition-all ${
              selectedLevel === 'all'
                ? 'border-[var(--ink-900)] bg-[var(--brand-gold)] text-[var(--ink-900)] shadow-[0_3px_0_#0E0E1A]'
                : 'border-[var(--line)] bg-[var(--surface-card)] text-[var(--ink-700)] hover:border-[var(--ink-900)]'
            }`}
          >
            All Levels ({courses.length})
          </button>

          {LEVELS.map((lvl) => {
            const active = selectedLevel === lvl;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => setSelectedLevel(lvl)}
                className={`rounded-xl border-2 px-4 py-2 text-sm font-bold transition-all ${
                  active
                    ? 'border-[var(--ink-900)] bg-[var(--brand-gold)] text-[var(--ink-900)] shadow-[0_3px_0_#0E0E1A]'
                    : 'border-[var(--line)] bg-[var(--surface-card)] text-[var(--ink-700)] hover:border-[var(--ink-900)]'
                }`}
              >
                {lvl} Level ({countByLevel[lvl]})
              </button>
            );
          })}
        </div>

        {/* Course Cards Grid */}
        {filteredCourses.length > 0 ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.map((course) => (
              <Link
                key={course.slug}
                href={`/public-quizzes/${course.slug}`}
                className="group flex flex-col justify-between rounded-2xl border-2 border-[var(--ink-900)] bg-[var(--surface-card)] p-6 shadow-[0_5px_0_#0E0E1A] no-underline transition-all hover:-translate-y-1 hover:shadow-[0_8px_0_#0E0E1A]"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg border border-[var(--ink-900)] bg-[var(--brand-gold)] px-2.5 py-1 text-xs font-extrabold text-[var(--ink-900)]">
                        {course.code}
                      </span>
                      <span className="rounded-lg bg-[var(--surface-sunken)] px-2 py-1 text-xs font-bold text-[var(--ink-700)]">
                        {course.level}L
                      </span>
                    </div>
                    <span className="rounded-full bg-[var(--brand-violet-100)] px-2.5 py-0.5 text-xs font-bold text-[var(--brand-violet)]">
                      {course.questionCount} MCQs
                    </span>
                  </div>

                  <h2 className="mt-4 text-xl font-bold text-[var(--ink-900)] group-hover:text-[var(--brand-violet)] transition-colors">
                    {course.title}
                  </h2>

                  <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-500)]">
                    <GraduationCap className="h-3.5 w-3.5" /> {course.institution}
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-[var(--ink-700)]">
                    {course.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[var(--line)] pt-4 text-xs font-bold text-[var(--ink-700)]">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="h-3.5 w-3.5" /> {course.topicCount} Topics
                    </span>
                    {course.calcCount > 0 && (
                      <span className="inline-flex items-center gap-1 text-[var(--brand-violet)]">
                        <Calculator className="h-3.5 w-3.5" /> {course.calcCount} Calcs
                      </span>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-[var(--ink-900)] transition-transform group-hover:translate-x-1">
                    Start <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border-2 border-dashed border-[var(--line)] bg-[var(--surface-card)] p-10 text-center">
            <p className="text-base font-bold text-[var(--ink-900)]">
              No {selectedLevel} Level public quizzes yet.
            </p>
            <p className="mt-1.5 text-sm text-[var(--ink-500)]">
              More courses are being added soon. Switch to another level or request a course.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => setSelectedLevel('all')}
                className="rounded-xl border-2 border-[var(--ink-900)] bg-[var(--brand-gold)] px-4 py-2 text-xs font-bold text-[var(--ink-900)]"
              >
                Show All Levels
              </button>
              <Link
                href="/request-course"
                className="rounded-xl border-2 border-[var(--ink-900)] bg-white px-4 py-2 text-xs font-bold text-[var(--ink-900)] no-underline hover:bg-[var(--surface-sunken)]"
              >
                Request a Course Quiz
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
