import type { Chapter, Topic } from './types';

export type NextStep =
  | { kind: 'lesson'; chapter: Chapter; chapterNumber: number; topic: Topic; started: boolean }
  | { kind: 'test'; chapter: Chapter; chapterNumber: number };

export const hasTest = (chapter: Chapter): boolean => (chapter.exercise?.questions?.length ?? 0) > 0;

export const topicsDone = (chapter: Chapter): boolean => (chapter.topics ?? []).every((topic) => topic.isCompleted);

/** The first thing this student can open and has not finished. Null when the course is done. Same as the website's. */
export function findNextStep(chapters: Chapter[]): NextStep | null {
  for (const [index, chapter] of chapters.entries()) {
    if (chapter.status === 'locked') continue;
    const topic = chapter.topics?.find((item) => item.isUnlocked && !item.isCompleted);
    if (topic) return { kind: 'lesson', chapter, chapterNumber: index + 1, topic, started: Boolean(topic.inProgress) };
    if (hasTest(chapter) && !chapter.isAssessmentPassed && topicsDone(chapter)) return { kind: 'test', chapter, chapterNumber: index + 1 };
  }
  return null;
}

export const courseHref = (courseId: string) => ({ pathname: '/course/[id]' as const, params: { id: courseId } });
export const lessonHref = (courseId: string, topicId: string) => ({ pathname: '/course/[id]/topic/[topicId]/learn' as const, params: { id: courseId, topicId } });
export const testHref = (courseId: string, chapterId: string) => ({ pathname: '/course/[id]/chapter/[chapterId]/assessment' as const, params: { id: courseId, chapterId } });

export const stepHref = (courseId: string, step: NextStep) =>
  step.kind === 'lesson' ? lessonHref(courseId, step.topic._id) : testHref(courseId, step.chapter._id);

/** "Chapter 1: Sets" is shown next to a number already, so drop the prefix. */
export const plainTitle = (title: string) => title.replace(/^(chapter|module|week)\s+\d+\s*[:.\-–—]\s*/i, '');
