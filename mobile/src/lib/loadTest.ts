import { chapterApi, progressApi } from './api';
import { getAssessmentProgressOffline, getOfflineChapters } from './offlineCourses';
import { isOnline } from './offlineSync';
import { useAuthStore } from '@/store/auth.store';
import type { AssessmentProgress, Chapter, Exercise } from './types';

export interface LoadedTest {
  title: string;
  /** Null when the chapter has no questions. */
  exercise: Exercise | null;
  saved: AssessmentProgress | null;
}

const withQuestions = (exercise?: Exercise | null) => (exercise?.questions?.length ? exercise : null);

async function savedTest(courseId: string, chapterId: string): Promise<LoadedTest | null> {
  const chapter = (await getOfflineChapters(courseId)).find((item) => item._id === chapterId);
  if (!chapter) return null;
  const saved = await getAssessmentProgressOffline(chapterId, useAuthStore.getState().user?._id);
  return { title: chapter.title, exercise: withQuestions(chapter.exercise), saved: saved as AssessmentProgress | null };
}

/** The test and how far the student got, from the server or from this phone. */
export async function loadTest(courseId: string, chapterId: string): Promise<LoadedTest> {
  let reason: unknown = new Error('Offline');
  if (await isOnline()) {
    try {
      const [chapters, written, saved] = await Promise.all([
        chapterApi.byCourse(courseId),
        chapterApi.getAssessment(chapterId).catch(() => null),
        progressApi.assessmentProgress(chapterId).catch(() => null),
      ]);
      const chapter = ((chapters.data.data || []) as Chapter[]).find((item) => item._id === chapterId);
      return { title: chapter?.title || 'Chapter test', exercise: withQuestions(written?.data?.data) || withQuestions(chapter?.exercise), saved: saved?.data?.data || null };
    } catch (error) {
      reason = error;
    }
  }
  const test = await savedTest(courseId, chapterId);
  if (!test) throw reason;
  return test;
}
