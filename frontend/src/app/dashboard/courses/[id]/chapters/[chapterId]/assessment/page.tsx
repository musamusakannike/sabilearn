'use client';

import React, { useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { chapterApi, progressApi } from '@/lib/api';
import { plainTitle } from '@/lib/course-path';
import { AssessmentProgress, Chapter, Exercise } from '@/lib/types';
import { useLoad } from '@/lib/useLoad';
import { EmptyState, ErrorState, Working } from '@/components/app/States';
import AssessmentStepPlayer from '@/components/lesson/AssessmentStepPlayer';

interface Loaded {
  title: string;
  exercise: Exercise | null;
  saved: AssessmentProgress | null;
}

export default function ChapterTestPage() {
  const { id: courseId, chapterId } = useParams<{ id: string; chapterId: string }>();
  const router = useRouter();
  const { data: test, failure, reload } = useLoad(
    useCallback(async (): Promise<Loaded> => {
      const [chaptersRes, testRes, savedRes] = await Promise.all([
        chapterApi.byCourse(courseId),
        chapterApi.getAssessment(chapterId).catch(() => null),
        progressApi.assessmentProgress(chapterId).catch(() => null),
      ]);
      const chapter = ((chaptersRes.data.data || []) as Chapter[]).find((item) => item._id === chapterId);
      const written: Exercise | undefined = testRes?.data?.data;
      const exercise = written?.questions?.length ? written : chapter?.exercise;
      return {
        title: plainTitle(chapter?.title || 'Chapter test'),
        exercise: exercise?.questions?.length ? exercise : null,
        saved: savedRes?.data?.data || null,
      };
    }, [courseId, chapterId])
  );
  const failed = failure !== null;

  const close = () => router.replace(`/dashboard/courses/${courseId}`);

  if (test?.exercise) {
    return <AssessmentStepPlayer exercise={test.exercise} courseId={courseId} chapterId={chapterId} chapterTitle={`Chapter test: ${test.title}`} savedProgress={test.saved} onClose={close} />;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      {failed ? (
        <ErrorState title="The test did not load" onRetry={reload} />
      ) : test ? (
        <EmptyState title="This chapter has no test yet">There are no questions for it.</EmptyState>
      ) : (
        <Working title="Getting your test ready">The first time a chapter test opens, its questions may still need to be written. That can take a minute.</Working>
      )}
      {(failed || test) && (
        <button type="button" onClick={close} className="btn btn-outline mt-6">
          Back to the course
        </button>
      )}
    </div>
  );
}
