import type { Metadata } from 'next';
import Navbar from '@/components/ui/Navbar';
import Footer from '@/components/ui/Footer';
import PublicQuizzesCatalog, {
  CatalogCourseSummary,
} from '@/components/public-quizzes/PublicQuizzesCatalog';
import {
  getCourseQuestions,
  PUBLIC_QUIZ_COURSES,
} from '@/data/public-quizzes/registry';
import { SITE_URL } from '@/lib/blog-server';

export const metadata: Metadata = {
  title: 'Public Course Quizzes — Free Practice MCQs | SabiLearn',
  description:
    'Take free, exam-style university course MCQ quizzes filtered by 100, 200, 300, and 400 level with instant feedback and worked LaTeX explanations on SabiLearn.',
  alternates: { canonical: `${SITE_URL}/public-quizzes` },
};

export default function PublicQuizzesIndexPage() {
  const summaries: CatalogCourseSummary[] = PUBLIC_QUIZ_COURSES.map((course) => {
    const questions = getCourseQuestions(course);
    return {
      slug: course.slug,
      code: course.code,
      level: course.level,
      title: course.title,
      institution: course.institution,
      description: course.description,
      topicCount: course.topics.length,
      questionCount: questions.length,
      calcCount: questions.filter((q) => q.difficulty === 'calculation').length,
    };
  });

  return (
    <>
      <Navbar />
      <PublicQuizzesCatalog courses={summaries} />
      <Footer />
    </>
  );
}
