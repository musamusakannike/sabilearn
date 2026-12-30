import { chapterApi, courseApi, paymentApi } from './api';
import { checkOfflineCourseAccess, computeChaptersWithStatus, getOfflineChapters, getOfflineCourseDetail, getOfflineTopics } from './offlineCourses';
import { cacheCourseChapters, cacheCourseDetail, cachePaymentStatus, getCachedPaymentStatus, getLocalCourseProgress, isOnline } from './offlineSync';
import { useAuthStore } from '@/store/auth.store';
import type { Chapter, Course, PaymentStatus } from './types';

export interface CourseData {
  course: Course;
  chapters: Chapter[];
  payment: PaymentStatus | null;
}

/** A course kept on this phone, with the same locks the server would apply. Null when it is not here. */
export async function loadSavedCourse(id: string): Promise<CourseData | null> {
  const user = useAuthStore.getState().user;
  const [course, chapters, topics, payment, progress] = await Promise.all([
    getOfflineCourseDetail(id),
    getOfflineChapters(id),
    getOfflineTopics(id),
    getCachedPaymentStatus(),
    getLocalCourseProgress(id, user?._id),
  ]);
  if (!course) return null;
  return { course, payment, chapters: computeChaptersWithStatus(chapters, topics, progress, checkOfflineCourseAccess(course, user, payment)) };
}

/** From the server when there is a connection, and kept for later. Otherwise from this phone. */
export async function loadCourse(id: string): Promise<CourseData> {
  let reason: unknown = new Error('Offline');
  if (await isOnline()) {
    try {
      const [courseRes, chaptersRes, paymentRes] = await Promise.all([courseApi.get(id), chapterApi.byCourse(id), paymentApi.me().catch(() => null)]);
      const course: Course = courseRes.data.data;
      const chapters: Chapter[] = chaptersRes.data.data || [];
      const payment: PaymentStatus | null = paymentRes?.data.data ?? null;
      if (course) void cacheCourseDetail(id, course);
      if (chapters.length > 0) void cacheCourseChapters(id, chapters);
      if (payment) void cachePaymentStatus(payment);
      return { course, chapters, payment };
    } catch (error) {
      reason = error;
      // The server answered that the course is gone or private: a saved copy would be wrong.
      const status = (error as { response?: { status?: number } })?.response?.status;
      if (status === 403 || status === 404) throw error;
    }
  }
  const saved = await loadSavedCourse(id);
  if (!saved) throw reason;
  return saved;
}
