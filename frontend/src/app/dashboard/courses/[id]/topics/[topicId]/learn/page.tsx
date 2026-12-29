'use client';

import React, { useCallback, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { chapterApi, topicApi } from '@/lib/api';
import { hasTest, lessonHref, testHref } from '@/lib/course-path';
import { Chapter, Topic } from '@/lib/types';
import { useLoad } from '@/lib/useLoad';
import { ErrorState, Skeleton } from '@/components/app/States';
import StepPlayer from '@/components/lesson/StepPlayer';

type Next = { label: string; href: string };

/** After this lesson: the next open lesson, else the chapter's test, else the course page. */
function whatIsNext(chapters: Chapter[], topic: Topic, courseId: string): Next {
  const ordered = chapters.flatMap((chapter) => (chapter.topics || []).map((item) => ({ chapter, topic: item })));
  const position = ordered.findIndex((item) => item.topic._id === topic._id);
  const chapter = ordered[position]?.chapter;

  const inChapter = ordered.slice(position + 1).find((item) => item.chapter === chapter && !item.topic.isCompleted);
  if (inChapter) return { label: 'Next lesson', href: lessonHref(courseId, inChapter.topic._id) };

  const restDone = chapter?.topics?.every((item) => item._id === topic._id || item.isCompleted);
  if (chapter && restDone && hasTest(chapter) && !chapter.isAssessmentPassed) {
    return { label: 'Take the chapter test', href: testHref(courseId, chapter._id) };
  }

  const later = ordered.slice(position + 1).find((item) => !item.topic.isCompleted && item.chapter.status !== 'locked' && item.topic.isUnlocked);
  if (later) return { label: 'Next lesson', href: lessonHref(courseId, later.topic._id) };
  return { label: 'Back to the course', href: `/dashboard/courses/${courseId}` };
}

export default function LearnPage() {
  const { id: courseId, topicId } = useParams<{ id: string; topicId: string }>();
  // Each lesson starts clean when Next lesson changes the address.
  return <Lesson key={topicId} courseId={courseId} topicId={topicId} />;
}

function Lesson({ courseId, topicId }: { courseId: string; topicId: string }) {
  const router = useRouter();
  const courseHref = `/dashboard/courses/${courseId}`;

  const { data, failure, reload } = useLoad(
    useCallback(async () => {
      const [topicRes, chaptersRes] = await Promise.all([topicApi.get(topicId), chapterApi.byCourse(courseId)]);
      const topic: Topic = topicRes.data.data;
      return { topic, next: whatIsNext(chaptersRes.data.data || [], topic, courseId) };
    }, [courseId, topicId])
  );

  const needsAccess = failure === 403;
  useEffect(() => {
    if (needsAccess) router.replace(`${courseHref}?paywall=true`);
  }, [needsAccess, courseHref, router]);

  if (failure !== null && !needsAccess) {
    const missing = failure === 404;
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <ErrorState
          title={missing ? 'This lesson does not exist' : 'The lesson did not load'}
          onRetry={missing ? undefined : reload}
        >
          {missing ? 'It may have been removed from the course.' : undefined}
        </ErrorState>
        <button type="button" onClick={() => router.push(courseHref)} className="text-link mt-5 min-h-11">
          Back to the course
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <div role="status" className="mx-auto grid max-w-3xl gap-4 px-4 pt-28 sm:px-6">
        <span className="sr-only">Opening your lesson</span>
        <Skeleton className="h-10 w-4/5" />
        <Skeleton className="mt-4 h-5 w-full" />
        <Skeleton className="h-5 w-11/12" />
        <Skeleton className="h-5 w-3/5" />
      </div>
    );
  }

  return <StepPlayer topic={data.topic} onClose={() => router.push(courseHref)} onContinue={() => router.push(data.next.href)} continueLabel={data.next.label} />;
}
