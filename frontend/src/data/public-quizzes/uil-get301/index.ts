import { PublicQuizCourse, PublicQuizTopic } from '@/types/public-quiz';
import {
  LAPLACE_COURSE_FALLBACK,
  LAPLACE_COURSE_SLUG,
} from '../uil-get311';
import { topic1StandardTransforms } from './topic1-standard-transforms';
import { topic2OperationalTheorems } from './topic2-operational-theorems';
import { topic3InversePartialFractions } from './topic3-inverse-partial-fractions';
import { topic4DifferentialEquations } from './topic4-differential-equations';

export const UIL_GET301_TOPICS: PublicQuizTopic[] = [
  topic1StandardTransforms,
  topic2OperationalTheorems,
  topic3InversePartialFractions,
  topic4DifferentialEquations,
];

export const uilGet301Course: PublicQuizCourse = {
  slug: 'uil-get301',
  code: 'UIL-GET 301',
  level: 300,
  title: 'Laplace Transforms & Applications',
  institution: 'University of Ilorin · 300L Engineering',
  description:
    '60 calculation-only MCQs covering every chapter of Laplace Transforms & Applications: standard transforms & linearity, First Shift / multiply-by-t / divide-by-t theorems, inverse transforms & partial fractions, and solving 1st/2nd-order & simultaneous ODEs.',
  topics: UIL_GET301_TOPICS,
  recommendedCourseSlug: LAPLACE_COURSE_SLUG,
  recommendedCourseFallback: LAPLACE_COURSE_FALLBACK,
  confettiThreshold: 65,
  seoKeywords: [
    'UIL GET 301',
    'UNILORIN Engineering Mathematics',
    'Laplace Transforms quiz',
    'GET 301 past questions',
    'Inverse Laplace partial fractions',
    'Differential equations Laplace transform',
    'SabiLearn',
  ],
};
