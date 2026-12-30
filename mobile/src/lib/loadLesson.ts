import type { Href } from 'expo-router';
import { chapterApi, topicApi } from './api';
import { courseHref, hasTest, lessonHref, testHref } from './course-path';
import { loadSavedCourse } from './loadCourse';
import { checkOfflineCourseAccess, getOfflineTopicById } from './offlineCourses';
import { isOnline } from './offlineSync';
import { useAuthStore } from '@/store/auth.store';
import type { Chapter, Topic } from './types';

export interface AfterLesson {
  label: string;
  href: Href;
}

/** After this lesson: the next open lesson, else the chapter's test, else the course page. Same as the website. */
export function whatIsNext(chapters: Chapter[], topicId: string, courseId: string): AfterLesson {
  const ordered = chapters.flatMap((chapter) => (chapter.topics || []).map((topic) => ({ chapter, topic })));
  const position = ordered.findIndex((item) => item.topic._id === topicId);
  const back = { label: 'Back to the course', href: courseHref(courseId) };
  if (position < 0) return back;
  const { chapter } = ordered[position];
  const later = ordered.slice(position + 1).filter((item) => !item.topic.isCompleted);

  const inChapter = later.find((item) => item.chapter === chapter);
  if (inChapter) return { label: 'Next lesson', href: lessonHref(courseId, inChapter.topic._id) };

  const restDone = chapter.topics?.every((topic) => topic._id === topicId || topic.isCompleted);
  if (restDone && hasTest(chapter) && !chapter.isAssessmentPassed) return { label: 'Take the chapter test', href: testHref(courseId, chapter._id) };

  const open = later.find((item) => item.chapter.status !== 'locked' && item.topic.isUnlocked);
  return open ? { label: 'Next lesson', href: lessonHref(courseId, open.topic._id) } : back;
}

/** Looks like a server answer, so screens treat "locked while offline" and "locked by the server" the same. */
export const locked = () => Object.assign(new Error('Locked'), { response: { status: 403 } });

async function savedLesson(courseId: string, topicId: string): Promise<Topic | null> {
  const [topic, saved] = await Promise.all([getOfflineTopicById(topicId), loadSavedCourse(courseId)]);
  if (!topic) return null;
  if (saved && !checkOfflineCourseAccess(saved.course, useAuthStore.getState().user, saved.payment)) throw locked();
  return topic;
}

/** The lesson from the server, or the copy on this phone when the server cannot be reached. */
export async function loadLesson(courseId: string, topicId: string): Promise<Topic> {
  let reason: unknown = new Error('Offline');
  if (await isOnline()) {
    try {
      const topic: Topic | undefined = (await topicApi.get(topicId)).data.data;
      if (topic) return topic;
      reason = { response: { status: 404 } };
    } catch (error) {
      reason = error;
      const status = (error as { response?: { status?: number } })?.response?.status;
      if (status === 403 || status === 404) throw error;
    }
  }
  const saved = await savedLesson(courseId, topicId);
  if (!saved) throw reason;
  return saved;
}

export async function loadAfterLesson(courseId: string, topicId: string): Promise<AfterLesson> {
  let chapters: Chapter[] = [];
  try {
    if (await isOnline()) chapters = (await chapterApi.byCourse(courseId)).data.data || [];
    else chapters = (await loadSavedCourse(courseId))?.chapters || [];
  } catch {
    // The lesson itself still works, it just ends at the course page.
  }
  return whatIsNext(chapters, topicId, courseId);
}
