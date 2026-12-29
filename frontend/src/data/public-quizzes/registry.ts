import { PublicQuizCourse } from '@/types/public-quiz';
import { uilGet311Course } from './uil-get311';
import { uilGet307Course } from './uil-get307';
import { uilGet305Course } from './uil-get305';
import { uilGet301Course } from './uil-get301';
import { uilEnt211Course } from './uil-ent211';

/**
 * Central registry of all public course quizzes. Import it on the server only: it pulls in every question.
 * For one course in the browser, pass the course down and use `./build`.
 *
 * To add a new course quiz:
 * 1. Create `src/data/public-quizzes/<your-slug>/index.ts` exporting a `PublicQuizCourse`.
 * 2. Import and append it to `PUBLIC_QUIZ_COURSES` below.
 *
 * Hub page, topic runner, dynamic OG image, metadata, and sitemap update automatically.
 */
export const PUBLIC_QUIZ_COURSES: PublicQuizCourse[] = [
  uilEnt211Course,
  uilGet301Course,
  uilGet305Course,
  uilGet307Course,
  uilGet311Course,
];

const COURSE_MAP = new Map<string, PublicQuizCourse>(
  PUBLIC_QUIZ_COURSES.map((course) => [course.slug, course])
);

export function getPublicQuizCourse(slug: string): PublicQuizCourse | undefined {
  return COURSE_MAP.get(slug);
}

export function getAllPublicQuizSlugs(): string[] {
  return PUBLIC_QUIZ_COURSES.map((c) => c.slug);
}

export { getCourseQuestions, getCourseTopicById } from './build';
