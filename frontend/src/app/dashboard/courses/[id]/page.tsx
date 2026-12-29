'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { chapterApi, courseApi, paymentApi } from '@/lib/api';
import { findNextStep, stepHref } from '@/lib/course-path';
import { formatKobo } from '@/lib/money';
import { Chapter, Course, PaymentStatus } from '@/lib/types';
import { useAuthStore } from '@/store/auth.store';
import Page, { BackLink } from '@/components/app/Page';
import Avatar from '@/components/app/Avatar';
import Progress from '@/components/app/Progress';
import { courseFacts } from '@/components/app/Course';
import CourseBanner from '@/components/app/CourseBanner';
import { ErrorState, Skeleton } from '@/components/app/States';
import ChapterList, { markOpened } from '@/components/courses/ChapterList';
import CoursePaywallDialog from '@/components/courses/CoursePaywallDialog';

type Details = { course: Course; chapters: Chapter[]; payment: PaymentStatus | null };

const BACK = { href: '/dashboard/courses', label: 'Courses' };

export default function CourseDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const sentFromLesson = useSearchParams().get('paywall') === 'true';
  const isAdmin = useAuthStore((state) => state.user?.role === 'admin');
  const [data, setData] = useState<Details | null>(null);
  const [failure, setFailure] = useState<'missing' | 'network' | null>(null);
  const [paywallOpen, setPaywallOpen] = useState(sentFromLesson);

  const load = useCallback(() => {
    Promise.all([courseApi.get(id), chapterApi.byCourse(id), paymentApi.me().catch(() => null)])
      .then(([course, chapters, payment]) => {
        setData({ course: course.data.data, chapters: chapters.data.data ?? [], payment: payment?.data.data ?? null });
        setFailure(null);
      })
      .catch((error) => setFailure([400, 403, 404].includes(error?.response?.status) ? 'missing' : 'network'));
  }, [id]);
  useEffect(load, [load]);

  if (failure === 'missing') {
    return (
      <Page narrow back={BACK} title="This course is not available" intro="It may have been removed, or its owner made it private.">
        <Link href="/dashboard/courses" className="btn btn-gold">
          See the courses
        </Link>
      </Page>
    );
  }
  if (failure || !data) {
    return (
      <div className="mx-auto w-full max-w-6xl pt-6 lg:pt-10">
        <BackLink {...BACK} />
        {failure ? (
          <ErrorState onRetry={load} />
        ) : (
          <div role="status">
            <span className="sr-only">Loading the course</span>
            <Skeleton className="h-12 w-2/3" />
            <Skeleton className="mt-5 h-5 w-1/3" />
            <Skeleton className="mt-12 h-80" />
          </div>
        )}
      </div>
    );
  }

  const { course, chapters, payment } = data;
  const hasAccess = course.isFree || isAdmin || payment?.subscription?.status === 'active' || Boolean(payment?.purchasedCourseIds?.includes(course._id));
  const next = findNextStep(chapters);
  const topics = chapters.flatMap((chapter) => chapter.topics ?? []);
  const doneTopics = topics.filter((topic) => topic.isCompleted).length;
  const percent = topics.length ? Math.round((doneTopics / topics.length) * 100) : 0;
  const facts = [
    course.category,
    ...courseFacts({ ...course, topicCount: topics.length || course.topicCount }),
    course.registeredUsersCount ? `${course.registeredUsersCount.toLocaleString('en-NG')} ${course.registeredUsersCount === 1 ? 'student' : 'students'}` : undefined,
  ].filter(Boolean);

  const share = async () => {
    const publicPage = course.slug && !course.isAiGenerated ? `/courses/${course.slug}` : `/dashboard/courses/${course._id}`;
    try {
      await navigator.clipboard.writeText(window.location.origin + publicPage);
      toast.success('Course link copied');
    } catch {
      toast.error('Your browser blocked copying. Copy the address from the top of the page.');
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl pt-6 pb-16 lg:pt-10">
      <BackLink {...BACK} />
      <header className="grid items-start gap-x-12 gap-y-8 grid-cols-1 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div>
          <h1 className="font-headline text-[clamp(2rem,4.5vw,3rem)] leading-[1.05] font-extrabold tracking-[-0.035em] text-(--ink-900)">{course.title}</h1>
          <p className="mt-4 text-lg">{facts.join(', ')}</p>

          {hasAccess && doneTopics > 0 && (
            <div className="mt-6 max-w-md">
              <Progress value={percent} label={`${percent}% of lessons done`} />
              <p className="mt-2">
                {doneTopics} of {topics.length} lessons done
              </p>
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            {!hasAccess ? (
              <button type="button" onClick={() => setPaywallOpen(true)} className="btn btn-gold font-headline">
                Get this course, {formatKobo(course.price)}
              </button>
            ) : next ? (
              <Link
                href={stepHref(id, next)}
                onClick={() => next.kind === 'lesson' && markOpened(id, next.chapter._id, next.topic)}
                className="btn btn-gold"
              >
                {next.kind === 'test' ? `Take the chapter ${next.chapterNumber} test` : doneTopics || next.started ? 'Continue the course' : 'Start the course'}
              </Link>
            ) : (
              topics.length > 0 && <p className="font-headline text-xl font-bold text-(--ink-900)">You finished this course.</p>
            )}
            <button type="button" onClick={share} className="text-link min-h-11 text-(--ink-900)">
              Copy link
            </button>
          </div>
          {hasAccess && next && (
            <p className="mt-4">
              Next: <span className="font-semibold text-(--ink-900)">{next.kind === 'lesson' ? next.topic.title : `${next.chapter.title} test`}</span>
            </p>
          )}
        </div>
        <CourseBanner course={course} className="order-first aspect-[16/9] lg:order-none" />
      </header>

      <div className="mt-14 grid gap-x-12 gap-y-14 grid-cols-1 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
        <section aria-labelledby="contents-title">
          <h2 id="contents-title" className="mb-4 font-headline text-2xl sm:text-3xl font-bold tracking-tight text-(--ink-900)">
            Contents
          </h2>
          {chapters.length ? (
            <ChapterList courseId={id} chapters={chapters} next={next} hasAccess={hasAccess} onLocked={() => setPaywallOpen(true)} />
          ) : (
            <p>The lessons for this course are not ready yet.</p>
          )}
        </section>

        <aside className="grid content-start gap-10">
          <About text={course.longDescription || course.description} />
          <BulletSection title="What you will learn" items={course.whatYouWillLearn} />
          <BulletSection title="Before you start" items={course.prerequisites} />
          {!!course.authors?.length && (
            <section>
              <h2 className="font-headline text-xl font-bold text-(--ink-900)">{course.authors.length === 1 ? 'Written by' : 'Authors'}</h2>
              <ul className="mt-3 grid gap-4">
                {course.authors.map((author) => (
                  <li key={author.name} className="flex items-center gap-3">
                    <Avatar person={author} size={44} />
                    <span>
                      <span className="block font-semibold text-(--ink-900)">{author.name}</span>
                      {author.role && <span className="block text-sm">{author.role}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
      {!hasAccess && <CoursePaywallDialog open={paywallOpen} onClose={() => setPaywallOpen(false)} course={course} />}
    </div>
  );
}

function About({ text }: { text?: string }) {
  const [open, setOpen] = useState(false);
  if (!text) return null;
  const long = text.length > 320;
  return (
    <section>
      <h2 className="font-headline text-xl font-bold text-(--ink-900)">About</h2>
      <p className={`mt-3 whitespace-pre-line ${long && !open ? 'line-clamp-6' : ''}`}>{text}</p>
      {long && (
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="text-link min-h-11 text-(--ink-900)">
          {open ? 'Show less' : 'Read all'}
        </button>
      )}
    </section>
  );
}

function BulletSection({ title, items }: { title: string; items?: string[] }) {
  if (!items?.length) return null;
  return (
    <section>
      <h2 className="font-headline text-xl font-bold text-(--ink-900)">{title}</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 marker:text-(--ink-900)">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
