import { PublicQuizTopic } from '@/types/public-quiz';

export const topic1StandardTransforms: PublicQuizTopic = {
  id: 'standard-transforms',
  title: 'Standard Laplace Transforms & Linearity',
  shortTitle: 'Standard Transforms',
  description:
    'Evaluating the Laplace integral, constants, exponentials, powers of t via the factorial rule, trigonometric and hyperbolic transforms, and combining linear sums over a single denominator.',
  icon: 'Calculator',
  accent: 'gold',
  questions: [
    {
      id: 'g301-t1-q1',
      topicId: 'standard-transforms',
      difficulty: 'calculation',
      question:
        'Evaluate the Laplace integral $\\int_0^\\infty 9e^{-st}\\,dt$ for $s > 0$.',
      options: [
        { id: 'a', text: '$\\dfrac{9}{s}$' },
        { id: 'b', text: '$\\dfrac{1}{9s}$' },
        { id: 'c', text: '$\\dfrac{9}{s - 9}$' },
        { id: 'd', text: '$\\dfrac{9}{s^2}$' },
      ],
      correctAnswer: 'a',
      explanation:
        '$$\\int_0^\\infty 9e^{-st}\\,dt = \\left[-\\frac{9}{s}e^{-st}\\right]_0^\\infty = 0 - \\left(-\\frac{9}{s}\\right) = \\frac{9}{s}$$',
    },
    {
      id: 'g301-t1-q2',
      topicId: 'standard-transforms',
      difficulty: 'calculation',
      question:
        'Find the Laplace transform of $f(t) = 6e^{-7t}$.',
      options: [
        { id: 'a', text: '$\\dfrac{6}{s - 7}$' },
        { id: 'b', text: '$\\dfrac{6}{s + 7}$' },
        { id: 'c', text: '$\\dfrac{1}{6s + 7}$' },
        { id: 'd', text: '$-\\dfrac{42}{s + 7}$' },
      ],
      correctAnswer: 'b',
      explanation:
        'Using $\\mathcal{L}\\{e^{at}\\} = \\dfrac{1}{s - a}$ with $a = -7$: $$\\mathcal{L}\\{6e^{-7t}\\} = \\frac{6}{s - (-7)} = \\frac{6}{s + 7}$$',
    },
    {
      id: 'g301-t1-q3',
      topicId: 'standard-transforms',
      difficulty: 'calculation',
      question:
        'Calculate $\\mathcal{L}\\{5e^{4t} - 3e^{-2t}\\}$ as a single simplified fraction.',
      options: [
        { id: 'a', text: '$\\dfrac{2s + 22}{(s - 4)(s + 2)}$' },
        { id: 'b', text: '$\\dfrac{2s - 2}{(s - 4)(s + 2)}$' },
        { id: 'c', text: '$\\dfrac{8s - 2}{(s - 4)(s + 2)}$' },
        { id: 'd', text: '$\\dfrac{2s + 2}{(s - 4)(s + 2)}$' },
      ],
      correctAnswer: 'a',
      explanation:
        '$$\\frac{5}{s - 4} - \\frac{3}{s + 2} = \\frac{5(s + 2) - 3(s - 4)}{(s - 4)(s + 2)} = \\frac{5s + 10 - 3s + 12}{(s - 4)(s + 2)} = \\frac{2s + 22}{(s - 4)(s + 2)}$$',
    },
    {
      id: 'g301-t1-q4',
      topicId: 'standard-transforms',
      difficulty: 'calculation',
      question:
        'Calculate $\\mathcal{L}\\{t^5\\}$.',
      options: [
        { id: 'a', text: '$\\dfrac{24}{s^6}$' },
        { id: 'b', text: '$\\dfrac{120}{s^5}$' },
        { id: 'c', text: '$\\dfrac{120}{s^6}$' },
        { id: 'd', text: '$\\dfrac{5}{s^6}$' },
      ],
      correctAnswer: 'c',
      explanation:
        'Using $\\mathcal{L}\\{t^n\\} = \\dfrac{n!}{s^{n+1}}$ with $n = 5$: $$\\mathcal{L}\\{t^5\\} = \\frac{5!}{s^{5+1}} = \\frac{120}{s^6}$$',
    },
    {
      id: 'g301-t1-q5',
      topicId: 'standard-transforms',
      difficulty: 'calculation',
      question:
        'Evaluate $\\mathcal{L}\\left\\{\\dfrac{1}{3}t^4 + 4t^2\\right\\}$.',
      options: [
        { id: 'a', text: '$\\dfrac{8}{s^5} + \\dfrac{4}{s^3}$' },
        { id: 'b', text: '$\\dfrac{8}{s^5} + \\dfrac{8}{s^3}$' },
        { id: 'c', text: '$\\dfrac{24}{s^5} + \\dfrac{8}{s^3}$' },
        { id: 'd', text: '$\\dfrac{8}{s^4} + \\dfrac{8}{s^2}$' },
      ],
      correctAnswer: 'b',
      explanation:
        '$$\\mathcal{L}\\left\\{\\frac{1}{3}t^4 + 4t^2\\right\\} = \\frac{1}{3} \\cdot \\frac{4!}{s^5} + 4 \\cdot \\frac{2!}{s^3} = \\frac{24}{3s^5} + \\frac{8}{s^3} = \\frac{8}{s^5} + \\frac{8}{s^3}$$',
    },
    {
      id: 'g301-t1-q6',
      topicId: 'standard-transforms',
      difficulty: 'calculation',
      question:
        'Find $\\mathcal{L}\\{2t^3 - 5t^2 + 4t - 7\\}$ expressed as a single fraction over $s^4$.',
      options: [
        { id: 'a', text: '$\\dfrac{-7s^3 + 4s^2 - 10s + 12}{s^4}$' },
        { id: 'b', text: '$\\dfrac{-7s^3 + 4s^2 - 5s + 6}{s^4}$' },
        { id: 'c', text: '$\\dfrac{12s^3 - 10s^2 + 4s - 7}{s^4}$' },
        { id: 'd', text: '$\\dfrac{-7s^3 + 8s^2 - 10s + 12}{s^4}$' },
      ],
      correctAnswer: 'a',
      explanation:
        'Transform term-by-term: $$\\frac{2(3!)}{s^4} - \\frac{5(2!)}{s^3} + \\frac{4(1!)}{s^2} - \\frac{7}{s} = \\frac{12 - 10s + 4s^2 - 7s^3}{s^4} = \\frac{-7s^3 + 4s^2 - 10s + 12}{s^4}$$',
    },
    {
      id: 'g301-t1-q7',
      topicId: 'standard-transforms',
      difficulty: 'calculation',
      question:
        'Calculate $\\mathcal{L}\\{6\\sin 5t\\}$.',
      options: [
        { id: 'a', text: '$\\dfrac{6s}{s^2 + 25}$' },
        { id: 'b', text: '$\\dfrac{30}{s^2 - 25}$' },
        { id: 'c', text: '$\\dfrac{30}{s^2 + 25}$' },
        { id: 'd', text: '$\\dfrac{5}{s^2 + 36}$' },
      ],
      correctAnswer: 'c',
      explanation:
        'Using $\\mathcal{L}\\{\\sin \\omega t\\} = \\dfrac{\\omega}{s^2 + \\omega^2}$ with $\\omega = 5$: $$\\mathcal{L}\\{6\\sin 5t\\} = 6 \\cdot \\frac{5}{s^2 + 5^2} = \\frac{30}{s^2 + 25}$$',
    },
    {
      id: 'g301-t1-q8',
      topicId: 'standard-transforms',
      difficulty: 'calculation',
      question:
        'Calculate $\\mathcal{L}\\{4\\cos 7t\\}$.',
      options: [
        { id: 'a', text: '$\\dfrac{28}{s^2 + 49}$' },
        { id: 'b', text: '$\\dfrac{4s}{s^2 - 49}$' },
        { id: 'c', text: '$\\dfrac{4s}{s^2 + 7}$' },
        { id: 'd', text: '$\\dfrac{4s}{s^2 + 49}$' },
      ],
      correctAnswer: 'd',
      explanation:
        'Using $\\mathcal{L}\\{\\cos \\omega t\\} = \\dfrac{s}{s^2 + \\omega^2}$ with $\\omega = 7$: $$\\mathcal{L}\\{4\\cos 7t\\} = \\frac{4s}{s^2 + 49}$$',
    },
    {
      id: 'g301-t1-q9',
      topicId: 'standard-transforms',
      difficulty: 'calculation',
      question:
        'Find $\\mathcal{L}\\{5\\sinh 4t\\}$.',
      options: [
        { id: 'a', text: '$\\dfrac{20}{s^2 - 16}$' },
        { id: 'b', text: '$\\dfrac{20}{s^2 + 16}$' },
        { id: 'c', text: '$\\dfrac{5s}{s^2 - 16}$' },
        { id: 'd', text: '$\\dfrac{4}{s^2 - 25}$' },
      ],
      correctAnswer: 'a',
      explanation:
        'Using $\\mathcal{L}\\{\\sinh at\\} = \\dfrac{a}{s^2 - a^2}$ with $a = 4$: $$\\mathcal{L}\\{5\\sinh 4t\\} = 5 \\cdot \\frac{4}{s^2 - 16} = \\frac{20}{s^2 - 16}$$',
    },
    {
      id: 'g301-t1-q10',
      topicId: 'standard-transforms',
      difficulty: 'calculation',
      question:
        'Find $\\mathcal{L}\\{8\\cosh 3t\\}$.',
      options: [
        { id: 'a', text: '$\\dfrac{24}{s^2 - 9}$' },
        { id: 'b', text: '$\\dfrac{8s}{s^2 + 9}$' },
        { id: 'c', text: '$\\dfrac{8s}{s^2 - 9}$' },
        { id: 'd', text: '$\\dfrac{8s}{s^2 - 3}$' },
      ],
      correctAnswer: 'c',
      explanation:
        'Using $\\mathcal{L}\\{\\cosh at\\} = \\dfrac{s}{s^2 - a^2}$ with $a = 3$: $$\\mathcal{L}\\{8\\cosh 3t\\} = \\frac{8s}{s^2 - 9}$$',
    },
    {
      id: 'g301-t1-q11',
      topicId: 'standard-transforms',
      difficulty: 'calculation',
      question:
        'Evaluate $\\mathcal{L}\\{5\\cos 3t - 2\\sin 3t\\}$ as a single fraction.',
      options: [
        { id: 'a', text: '$\\dfrac{5s - 2}{s^2 + 9}$' },
        { id: 'b', text: '$\\dfrac{5s - 6}{s^2 + 9}$' },
        { id: 'c', text: '$\\dfrac{15 - 2s}{s^2 + 9}$' },
        { id: 'd', text: '$\\dfrac{5s + 6}{s^2 - 9}$' },
      ],
      correctAnswer: 'b',
      explanation:
        '$$\\mathcal{L}\\{5\\cos 3t - 2\\sin 3t\\} = \\frac{5s}{s^2 + 9} - \\frac{2(3)}{s^2 + 9} = \\frac{5s - 6}{s^2 + 9}$$',
    },
    {
      id: 'g301-t1-q12',
      topicId: 'standard-transforms',
      difficulty: 'calculation',
      question:
        'Find $\\mathcal{L}\\{4e^{3t} + 3t\\}$ combined over a single denominator.',
      options: [
        { id: 'a', text: '$\\dfrac{4s^2 + 3s + 9}{s^2(s - 3)}$' },
        { id: 'b', text: '$\\dfrac{4s^2 + 3s - 9}{s^2(s - 3)}$' },
        { id: 'c', text: '$\\dfrac{4s^2 - 3s - 9}{s^2(s - 3)}$' },
        { id: 'd', text: '$\\dfrac{7s^2 - 9}{s^2(s - 3)}$' },
      ],
      correctAnswer: 'b',
      explanation:
        '$$\\frac{4}{s - 3} + \\frac{3}{s^2} = \\frac{4s^2 + 3(s - 3)}{s^2(s - 3)} = \\frac{4s^2 + 3s - 9}{s^2(s - 3)}$$',
    },
    {
      id: 'g301-t1-q13',
      topicId: 'standard-transforms',
      difficulty: 'calculation',
      question:
        'Combine $\\mathcal{L}\\{3e^{-2t} + \\sinh 2t\\}$ into a single simplified fraction.',
      options: [
        { id: 'a', text: '$\\dfrac{3s - 4}{s^2 - 4}$' },
        { id: 'b', text: '$\\dfrac{3s + 8}{s^2 - 4}$' },
        { id: 'c', text: '$\\dfrac{3s - 6}{s^2 - 4}$' },
        { id: 'd', text: '$\\dfrac{3s - 4}{(s + 2)(s^2 + 4)}$' },
      ],
      correctAnswer: 'a',
      explanation:
        'Since $s^2 - 4 = (s - 2)(s + 2)$: $$\\frac{3}{s + 2} + \\frac{2}{s^2 - 4} = \\frac{3(s - 2) + 2}{s^2 - 4} = \\frac{3s - 6 + 2}{s^2 - 4} = \\frac{3s - 4}{s^2 - 4}$$',
    },
    {
      id: 'g301-t1-q14',
      topicId: 'standard-transforms',
      difficulty: 'calculation',
      question:
        'Find $\\mathcal{L}\\{(2t + 3)^2\\}$ expressed as a single fraction over $s^3$.',
      options: [
        { id: 'a', text: '$\\dfrac{9s^2 + 12s + 4}{s^3}$' },
        { id: 'b', text: '$\\dfrac{9s^2 + 6s + 8}{s^3}$' },
        { id: 'c', text: '$\\dfrac{9s^2 + 12s + 8}{s^3}$' },
        { id: 'd', text: '$\\dfrac{4s^2 + 12s + 9}{s^3}$' },
      ],
      correctAnswer: 'c',
      explanation:
        'Expand first: $(2t + 3)^2 = 4t^2 + 12t + 9$. Transform term-by-term: $$\\frac{4(2!)}{s^3} + \\frac{12}{s^2} + \\frac{9}{s} = \\frac{8 + 12s + 9s^2}{s^3} = \\frac{9s^2 + 12s + 8}{s^3}$$',
    },
    {
      id: 'g301-t1-q15',
      topicId: 'standard-transforms',
      difficulty: 'calculation',
      question:
        'Express $\\mathcal{L}\\{2 + \\cos 4t\\}$ as a single fraction.',
      options: [
        { id: 'a', text: '$\\dfrac{3s^2 + 32}{s(s^2 + 16)}$' },
        { id: 'b', text: '$\\dfrac{2s^2 + s + 32}{s(s^2 + 16)}$' },
        { id: 'c', text: '$\\dfrac{3s^2 + 16}{s(s^2 + 16)}$' },
        { id: 'd', text: '$\\dfrac{2s^2 + 32}{s(s^2 + 16)}$' },
      ],
      correctAnswer: 'a',
      explanation:
        '$$\\frac{2}{s} + \\frac{s}{s^2 + 16} = \\frac{2(s^2 + 16) + s^2}{s(s^2 + 16)} = \\frac{3s^2 + 32}{s(s^2 + 16)}$$',
    },
  ],
};
