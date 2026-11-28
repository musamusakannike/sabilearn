import { PublicQuizCourse } from '@/types/public-quiz';
import { UIL_ENT211_TOPICS } from './topics';

export const uilEnt211Course: PublicQuizCourse = {
  slug: 'uil-ent211',
  code: 'ENT 211',
  level: 200,
  title: 'Entrepreneurship and Innovation',
  institution: 'University of Ilorin · 200L General Studies',
  description:
    '450 chapter-by-chapter MCQs covering the Concept of Entrepreneurship, Nigerian Business Environment, Innovation & Employability, Feasibility Studies, Marketing, Business Planning, Finance & Accounting, HRM, and E-Commerce.',
  topics: UIL_ENT211_TOPICS,
  confettiThreshold: 65,
  seoKeywords: [
    'ENT 211',
    'UNILORIN ENT 211',
    'ENT 211 quiz',
    'Entrepreneurship and Innovation MCQ',
    'ENT 211 past questions',
    'SabiLearn',
  ],
};
