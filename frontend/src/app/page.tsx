import type { Metadata } from 'next';
import Navbar from '@/components/ui/Navbar';
import { faqs } from '@/lib/faqs';
import { fetchPublicCourses } from '@/lib/course-server';
import { getCourseQuestions, getPublicQuizCourse, PUBLIC_QUIZ_COURSES } from '@/data/public-quizzes/registry';
import { renderMathHtml, speakMath } from '@/lib/render-math';
import Hero from '@/components/landing/Hero';
import CourseStrip, { type StripItem } from '@/components/landing/CourseStrip';
import NotesToExam from '@/components/landing/NotesToExam';
import TryQuestion, { type RenderedQuestion } from '@/components/landing/TryQuestion';
import QuizBank, { type QuizCover } from '@/components/landing/QuizBank';
import TechSkills from '@/components/landing/TechSkills';
import Pricing from '@/components/landing/Pricing';
import Faq from '@/components/landing/Faq';
import Closing from '@/components/landing/Closing';
import LandingMotion from '@/components/landing/LandingMotion';
import Footer from '@/components/ui/Footer';
import WelcomeBack from '@/components/landing/WelcomeBack';

export const metadata: Metadata = {
  title: 'SabiLearn — Learn a skill. Sabi it for life.',
  description:
    'Courses, interactive exercises, practice quizzes, and AI study tools built for Nigerian learners. Start free, track your progress, and sabi a new skill for life.',
  keywords: [
    'SabiLearn',
    'Nigerian EdTech',
    'learn practical skills',
    'online courses Nigeria',
    'interactive coding quizzes',
    'AI study assistant',
    'study smarter Nigeria',
  ],
  alternates: { canonical: '/' },
  openGraph: {
    title: 'SabiLearn — Learn a skill. Sabi it for life.',
    description:
      'Courses, interactive exercises, practice quizzes, and AI study tools built for Nigerian learners.',
    url: '/',
    siteName: 'SabiLearn',
    locale: 'en_NG',
    type: 'website',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'SabiLearn — Learn a skill. Sabi it for life.',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SabiLearn — Learn a skill. Sabi it for life.',
    description:
      'Courses, interactive exercises, practice quizzes, and AI study tools built for Nigerian learners.',
    images: ['/og-image.png'],
  },
};

const pageJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': 'https://sabilearn.online/#webpage',
      name: 'SabiLearn — Learn a skill. Sabi it for life.',
      url: 'https://sabilearn.online/',
      description:
        'Courses, interactive exercises, practice quizzes, and AI study tools built for Nigerian learners.',
      inLanguage: 'en-NG',
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: 'https://sabilearn.online/og-image.png',
      },
    },
    {
      '@type': 'FAQPage',
      '@id': 'https://sabilearn.online/#faq',
      mainEntity: faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    },
  ],
};

export const revalidate = 300;

/* The question bank is large. Everything below runs on the server and only
   these small summaries reach the browser. */
const covers: QuizCover[] = PUBLIC_QUIZ_COURSES.map((course) => ({
  slug: course.slug,
  code: course.code,
  title: course.title,
  level: course.level,
  questions: getCourseQuestions(course).length,
  topics: course.topics.length,
}));

const stripItems: StripItem[] = [0, 1, 2].flatMap((n) =>
  PUBLIC_QUIZ_COURSES.filter((course) => course.topics[n]).map((course) => ({ code: course.code, title: course.topics[n].title }))
);

function pickQuestion(): RenderedQuestion | null {
  const course = getPublicQuizCourse('uil-get301');
  if (!course) return null;
  const questions = getCourseQuestions(course);
  const question = questions.find((q) => q.id === 'g301-t1-q2') ?? questions[0];
  if (!question) return null;
  return {
    courseCode: course.code,
    courseTitle: course.title,
    courseHref: `/public-quizzes/${course.slug}`,
    questionCount: questions.length,
    questionHtml: renderMathHtml(question.question),
    options: question.options.map((option) => ({ id: option.id, html: renderMathHtml(option.text), spoken: speakMath(option.text) })),
    correctId: question.correctAnswer,
    explanationHtml: renderMathHtml(question.explanation),
  };
}

const tryQuestion = pickQuestion();

export default async function LandingPage() {
  const { data: courses } = await fetchPublicCourses({ limit: 50 });
  const techCourses = courses
    .filter((course) => course.track !== 'academic')
    .slice(0, 7)
    .map((course) => ({ title: course.title.split(':')[0], slug: course.slug }));
  const allCoursesFree = courses.length > 0 && courses.every((course) => course.isFree);

  return (
    <div className="redesign bg-(--surface-page)">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageJsonLd) }}
      />
      <WelcomeBack />
      <Navbar />
      <main>
        <Hero />
        <CourseStrip items={stripItems} />
        <NotesToExam />
        {tryQuestion && <TryQuestion question={tryQuestion} />}
        <QuizBank covers={covers} />
        <TechSkills courses={techCourses} />
        <Pricing allCoursesFree={allCoursesFree} />
        <Faq />
        <Closing />
      </main>
      <Footer />
      <LandingMotion />
    </div>
  );
}
