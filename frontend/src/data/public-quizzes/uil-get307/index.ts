import { PublicQuizCourse, PublicQuizTopic } from '@/types/public-quiz';
import {
  LAPLACE_COURSE_FALLBACK,
  LAPLACE_COURSE_SLUG,
} from '../uil-get311';
import { topic1AiFoundationsSearch } from './topic1-ai-foundations-search';
import { topic2PropositionalLogic } from './topic2-propositional-logic';
import { topic3LogicalInference } from './topic3-logical-inference';
import { topic4MlWorkflowPreprocessing } from './topic4-ml-workflow-preprocessing';
import { topic5MlAlgorithmsChallenges } from './topic5-ml-algorithms-challenges';
import { topic6ModelEvaluation } from './topic6-model-evaluation';

export const UIL_GET307_TOPICS: PublicQuizTopic[] = [
  topic1AiFoundationsSearch,
  topic2PropositionalLogic,
  topic3LogicalInference,
  topic4MlWorkflowPreprocessing,
  topic5MlAlgorithmsChallenges,
  topic6ModelEvaluation,
];

export const uilGet307Course: PublicQuizCourse = {
  slug: 'uil-get307',
  code: 'UIL-GET 307',
  level: 300,
  title: 'Introduction to Artificial Intelligence, Machine Learning and Convergent Technologies',
  institution: 'University of Ilorin · 300L Engineering',
  description:
    '218 exam-style conceptual and calculation MCQs covering AI Foundations, State-Space Search (BFS, DFS, UCS, A*), Propositional Logic & Inference, ML Preprocessing & Feature Selection, Supervised/Unsupervised/RL Algorithms, and Model Evaluation Metrics.',
  topics: UIL_GET307_TOPICS,
  recommendedCourseSlug: LAPLACE_COURSE_SLUG,
  recommendedCourseFallback: LAPLACE_COURSE_FALLBACK,
  confettiThreshold: 65,
  seoKeywords: [
    'UIL GET 307',
    'UNILORIN Artificial Intelligence',
    'GET 307 quiz',
    'GET 307 past questions',
    'Introduction to AI Machine Learning and Convergent Technologies',
    'SabiLearn',
  ],
};
