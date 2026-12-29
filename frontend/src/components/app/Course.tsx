import React from 'react';
import Link from 'next/link';
import { Course } from '@/lib/types';
import { formatKobo } from '@/lib/money';
import Progress from './Progress';

const LEVELS: Record<string, string> = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };

/** Only facts the server sent. Nothing is filled in when a value is missing. */
export function courseFacts(course: Partial<Course>): string[] {
  const meta = course.academicMeta;
  return [
    meta?.courseCode,
    meta?.level && meta.level !== 'postgraduate' ? meta.level.replace('L', ' level') : undefined,
    course.topicCount ? `${course.topicCount} lessons` : undefined,
    !meta?.level && course.difficulty ? LEVELS[course.difficulty] : undefined,
  ].filter((fact): fact is string => Boolean(fact));
}

export function CourseBanner({ course, className = '' }: { course: Partial<Course>; className?: string }) {
  return (
    <span className={`relative block overflow-hidden rounded-md bg-(--brand-violet) ${className}`}>
      {course.banner ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={course.banner} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
      ) : (
        <span aria-hidden="true" className="on-violet grid-paper absolute inset-0 grid place-items-center font-headline text-3xl font-extrabold text-white">
          {course.academicMeta?.courseCode || course.title?.charAt(0)}
        </span>
      )}
    </span>
  );
}

/** A course to open, in a grid. */
export function CourseCard({ course, percent, footer }: { course: Course; percent?: number; footer?: React.ReactNode }) {
  return (
    <article className="flex flex-col">
      <Link href={`/dashboard/courses/${course._id}`} className="group block rounded-md">
        <CourseBanner course={course} className="aspect-[16/10]" />
        <h3 className="mt-3.5 line-clamp-2 font-headline text-xl leading-snug font-bold text-(--ink-900) decoration-2 underline-offset-4 group-hover:underline">
          {course.title}
        </h3>
      </Link>
      <p className="mt-1.5 text-(--ink-700)">
        {[course.category, ...courseFacts(course)].filter(Boolean).join(', ')}
        {!course.isFree && course.price > 0 && <span className="font-headline font-semibold text-(--ink-900)">, {formatKobo(course.price)}</span>}
      </p>
      {percent !== undefined && percent > 0 && (
        <div className="mt-3 flex items-center gap-3">
          <Progress value={percent} label={`${course.title}: ${percent}% done`} className="flex-1" />
          <span className="text-sm font-semibold text-(--ink-900)">{percent}%</span>
        </div>
      )}
      {footer && <div className="mt-3">{footer}</div>}
    </article>
  );
}

/** A course already started, in a list. */
export function CourseRow({ course, detail, percent }: { course: Course; detail?: string; percent: number }) {
  return (
    <Link href={`/dashboard/courses/${course._id}`} className="group flex items-center gap-4 border-b py-4">
      <CourseBanner course={course} className="h-16 w-24 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 font-semibold text-(--ink-900) decoration-2 underline-offset-4 group-hover:underline">{course.title}</span>
        {detail && <span className="mt-0.5 block truncate text-sm text-(--ink-700)">{detail}</span>}
        <span className="mt-2 flex items-center gap-3">
          <Progress value={percent} label={`${percent}% done`} className="flex-1" />
          <span className="w-10 text-right text-sm font-semibold text-(--ink-900)">{percent}%</span>
        </span>
      </span>
    </Link>
  );
}
