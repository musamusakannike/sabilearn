import type { Metadata } from 'next';
import Link from 'next/link';
import PublicQuizzesCatalog, { CatalogCourseSummary } from '@/components/public-quizzes/PublicQuizzesCatalog';
import PublicShell, { PublicTitle } from '@/components/ui/PublicShell';
import { getCourseQuestions, PUBLIC_QUIZ_COURSES } from '@/data/public-quizzes/registry';
import { SITE_URL } from '@/lib/blog-server';

export const metadata: Metadata = {
  title: 'Public Course Quizzes — Free Practice MCQs | SabiLearn',
  description:
    'Take free, exam-style university course MCQ quizzes filtered by 100, 200, 300, and 400 level with instant feedback and worked LaTeX explanations on SabiLearn.',
  alternates: { canonical: `${SITE_URL}/public-quizzes` },
};

const courses: CatalogCourseSummary[] = PUBLIC_QUIZ_COURSES.map((course) => ({
  slug: course.slug,
  code: course.code,
  level: course.level,
  title: course.title,
  topics: course.topics.length,
  questions: getCourseQuestions(course).length,
}));

export default function PublicQuizzesIndexPage() {
  return (
    <PublicShell active="Quizzes">
      <PublicTitle>Practice quizzes</PublicTitle>
      <p className="mt-5 max-w-[56ch] text-lg">
        Exam-style questions for University of Ilorin courses, with an explanation after every answer. Free, and you do not need an account.
      </p>
      <PublicQuizzesCatalog courses={courses} />
      <p className="mt-12 text-lg">
        Not your course?{' '}
        <Link href="/request-course" className="text-link">
          Ask us to add it
        </Link>
      </p>
    </PublicShell>
  );
}
