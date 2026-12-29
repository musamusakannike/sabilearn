'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { courseApi, courseArchitectApi, progressApi } from '@/lib/api';
import { errorMessage } from '@/lib/person';
import { Course, PaginatedResponse, UserProgress } from '@/lib/types';
import { Subject, useSubject } from '@/lib/useSubject';
import Page from '@/components/app/Page';
import Tabs from '@/components/app/Tabs';
import { CourseCard } from '@/components/app/Course';
import { EmptyState, ErrorState, Skeleton } from '@/components/app/States';
import { useConfirm } from '@/components/app/Dialog';
import MyCourseActions from '@/components/courses/MyCourseActions';

type Shelf = 'catalogue' | 'mine' | 'shared';
type ShelfData = { courses: Course[]; page: number; pages: number; total: number };

const SUBJECTS: Array<{ value: Subject; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'academic', label: 'School' },
  { value: 'tech', label: 'Tech' },
];

const squash = (text: string) => text.toLowerCase().replace(/\s+/g, '');

/** Matches "MTH 101" and "mth101" alike. */
const matches = (course: Course, search: string) =>
  [course.title, course.description, course.category, course.academicMeta?.courseCode, course.academicMeta?.faculty, course.academicMeta?.department, ...(course.tags ?? [])].some(
    (text) => text && squash(text).includes(squash(search))
  );

async function fetchPage(shelf: Shelf, page: number, search: string): Promise<ShelfData> {
  const params = { page, limit: shelf === 'catalogue' ? 100 : 24, ...(shelf === 'shared' && search ? { search } : {}) };
  const request = shelf === 'catalogue' ? courseApi.list(params) : shelf === 'mine' ? courseArchitectApi.myCourses(params) : courseArchitectApi.publicCourses(params);
  const { data, pagination } = (await request).data as PaginatedResponse<Course>;
  return { courses: data ?? [], page, pages: pagination?.pages ?? 1, total: pagination?.total ?? data?.length ?? 0 };
}

export default function CoursesPage() {
  const [shelf, setShelf] = useState<Shelf>('catalogue');
  const [subject, setSubject] = useSubject();
  const [category, setCategory] = useState('all');
  const [level, setLevel] = useState('all');
  const [search, setSearch] = useState('');
  const [data, setData] = useState<ShelfData | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [percents, setPercents] = useState<Record<string, number>>({});
  const [confirm, confirmDialog] = useConfirm();
  const term = search.trim();
  const serverSearch = shelf === 'shared' ? term : '';

  useEffect(() => {
    progressApi
      .continueStudying()
      .then((res) =>
        setPercents(
          Object.fromEntries(
            (res.data.data as UserProgress[]).map((item) => [typeof item.course === 'object' ? item.course._id : item.course, item.percentCompleted ?? 0])
          )
        )
      )
      .catch(() => {});
  }, []);

  useEffect(() => {
    let current = true;
    const timer = setTimeout(
      () =>
        fetchPage(shelf, 1, serverSearch)
          .then((next) => {
            if (!current) return;
            setData(next);
            setFailed(false);
          })
          .catch(() => current && setFailed(true)),
      serverSearch ? 300 : 0
    );
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [shelf, serverSearch, attempt]);

  const inSubject = useMemo(
    () => (data?.courses ?? []).filter((course) => shelf !== 'catalogue' || subject === 'all' || (course.track ?? 'tech') === subject),
    [data, shelf, subject]
  );
  const categories = useMemo(() => Array.from(new Set(inSubject.map((course) => course.category).filter(Boolean))).sort(), [inSubject]);
  const chosenCategory = categories.includes(category) ? category : 'all';
  const shown = inSubject.filter(
    (course) =>
      (chosenCategory === 'all' || course.category === chosenCategory) &&
      (level === 'all' || course.difficulty === level) &&
      (!term || shelf === 'shared' || matches(course, term))
  );
  const filtered = Boolean(term) || chosenCategory !== 'all' || level !== 'all' || (shelf === 'catalogue' && subject !== 'all');

  const changeShelf = (next: Shelf) => {
    if (next === shelf) return;
    setShelf(next);
    setData(null);
    setFailed(false);
    setCategory('all');
    setLevel('all');
  };

  const clear = () => {
    setSearch('');
    setCategory('all');
    setLevel('all');
    setSubject('all');
  };

  const loadMore = async () => {
    if (!data) return;
    setLoadingMore(true);
    try {
      const next = await fetchPage(shelf, data.page + 1, serverSearch);
      setData({ ...next, courses: [...data.courses, ...next.courses] });
    } catch {
      toast.error('The next courses did not load. Try again.');
    } finally {
      setLoadingMore(false);
    }
  };

  const remove = async (course: Course) => {
    const sure = await confirm({
      title: 'Delete this course?',
      body: `“${course.title}” and all its lessons and tests will be gone for good.`,
      confirmLabel: 'Delete course',
      danger: true,
    });
    if (!sure) return;
    try {
      await courseArchitectApi.deleteCourse(course._id);
      setData((prev) => prev && { ...prev, total: prev.total - 1, courses: prev.courses.filter((item) => item._id !== course._id) });
      toast.success('Course deleted');
    } catch (error) {
      toast.error(errorMessage(error, 'The course was not deleted. Try again.'));
    }
  };

  return (
    <Page
      title="Courses"
      action={
        <Link href="/dashboard/ai/course-architect" className="btn btn-gold">
          Make a course from notes
        </Link>
      }
    >
      <Tabs
        label="Which courses"
        value={shelf}
        onChange={changeShelf}
        items={[
          { value: 'catalogue', label: 'Our courses' },
          { value: 'mine', label: 'Made by you' },
          { value: 'shared', label: 'Shared by students' },
        ]}
      />

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-[minmax(14rem,1fr)_auto_auto_auto]">
        <input
          type="search"
          aria-label="Search these courses"
          placeholder="Title or course code, like MTH 101"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="field max-lg:col-span-2"
        />
        {shelf === 'catalogue' && (
          <div role="group" aria-label="Subject" className="grid grid-cols-3 rounded border max-lg:col-span-2-[1.5px] bg-(--surface-card) [--rule:var(--ink-500)]">
            {SUBJECTS.map((item) => (
              <button
                key={item.value}
                type="button"
                aria-pressed={subject === item.value}
                onClick={() => setSubject(item.value)}
                className={`min-h-[49px] px-4 font-semibold ${subject === item.value ? 'bg-(--ink-900) text-white' : 'text-(--ink-900) hover:bg-(--surface-sunken)'}`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
        {categories.length > 1 && (
          <select aria-label="Topic" value={chosenCategory} onChange={(event) => setCategory(event.target.value)} className="field lg:w-52">
            <option value="all">Every topic</option>
            {categories.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        )}
        <select aria-label="Level" value={level} onChange={(event) => setLevel(event.target.value)} className="field lg:w-40">
          <option value="all">Any level</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
      </div>

      <div className="mt-8">
        {failed ? (
          <ErrorState onRetry={() => setAttempt(attempt + 1)}>The courses did not load. Check your connection, then try again.</ErrorState>
        ) : !data ? (
          <div role="status" className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            <span className="sr-only">Loading courses</span>
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index}>
                <Skeleton className="aspect-[16/10] rounded-md" />
                <Skeleton className="mt-4 h-6 w-4/5" />
                <Skeleton className="mt-2.5 h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : shown.length === 0 ? (
          filtered && (data.courses.length > 0 || term) ? (
            <EmptyState
              title="No course matches that"
              action={
                <div className="flex flex-wrap items-center gap-6">
                  <button type="button" onClick={clear} className="btn btn-outline">
                    Clear the filters
                  </button>
                  <Link href="/request-course" className="text-link text-(--ink-900)">
                    Ask us for a course
                  </Link>
                </div>
              }
            >
              Try a shorter word or the course code.
            </EmptyState>
          ) : shelf === 'mine' ? (
            <EmptyState title="You have not made a course yet">Upload a handout or your notes, and we split it into chapters with lessons and tests.</EmptyState>
          ) : (
            <EmptyState title="Nothing here yet">
              {shelf === 'shared' ? 'When a student makes a course and shares it with everyone, it shows up here.' : 'New courses will show up here.'}
            </EmptyState>
          )
        ) : (
          <>
            <h2 className="mb-5 font-text! text-base! font-normal! tracking-normal!">
              <span role="status">
                {shown.length === 1 ? '1 course' : `${shown.length} courses`}
                {data.pages > data.page && ` of ${data.total}`}
              </span>
            </h2>
            <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((course) => (
                <CourseCard
                  key={course._id}
                  course={course}
                  percent={percents[course._id]}
                  footer={
                    shelf === 'mine' ? (
                      <MyCourseActions
                        course={course}
                        onDelete={() => remove(course)}
                        onChange={(next) => setData((prev) => prev && { ...prev, courses: prev.courses.map((item) => (item._id === next._id ? next : item)) })}
                      />
                    ) : undefined
                  }
                />
              ))}
            </div>
          </>
        )}
        {data && data.page < data.pages && (
          <button type="button" onClick={loadMore} disabled={loadingMore} className="btn btn-outline mt-10">
            {loadingMore ? 'Loading' : 'Show more courses'}
          </button>
        )}
      </div>
      {confirmDialog}
    </Page>
  );
}
