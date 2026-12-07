import { PublicQuizTopic } from '@/types/public-quiz';

export const topic2OperationalTheorems: PublicQuizTopic = {
  id: 'operational-theorems',
  title: 'Operational Theorems (Shift, Multiply & Divide by t)',
  shortTitle: 'Operational Theorems',
  description:
    'Applying the First Shift Theorem, multiplying by t and t^n (-d/ds F(s)), combining shift with multiplication by t, transforming trig powers/products, and dividing by t via improper integrals.',
  icon: 'TrendingUp',
  accent: 'violet',
  questions: [
    {
      id: 'g301-t2-q1',
      topicId: 'operational-theorems',
      difficulty: 'calculation',
      question:
        'Use the First Shift Theorem to find $\\mathcal{L}\\{t^4 e^{-3t}\\}$.',
      options: [
        { id: 'a', text: '$\\dfrac{24}{(s - 3)^5}$' },
        { id: 'b', text: '$\\dfrac{24}{(s + 3)^5}$' },
        { id: 'c', text: '$\\dfrac{4}{(s + 3)^5}$' },
        { id: 'd', text: '$\\dfrac{24}{(s + 3)^4}$' },
      ],
      correctAnswer: 'b',
      explanation:
        '$\\mathcal{L}\\{t^4\\} = \\dfrac{4!}{s^5} = \\dfrac{24}{s^5}$. Replacing $s$ by $s + 3$ gives $\\dfrac{24}{(s + 3)^5}$.',
    },
    {
      id: 'g301-t2-q2',
      topicId: 'operational-theorems',
      difficulty: 'calculation',
      question:
        'Determine $\\mathcal{L}\\{3e^{2t}\\sin 5t\\}$ with the denominator expanded.',
      options: [
        { id: 'a', text: '$\\dfrac{15}{s^2 - 4s + 29}$' },
        { id: 'b', text: '$\\dfrac{15}{s^2 + 4s + 29}$' },
        { id: 'c', text: '$\\dfrac{3(s - 2)}{s^2 - 4s + 29}$' },
        { id: 'd', text: '$\\dfrac{15}{s^2 - 4s + 21}$' },
      ],
      correctAnswer: 'a',
      explanation:
        '$\\mathcal{L}\\{3\\sin 5t\\} = \\dfrac{15}{s^2 + 25}$. Shifting $s \\to s - 2$: $$\\frac{15}{(s - 2)^2 + 25} = \\frac{15}{s^2 - 4s + 4 + 25} = \\frac{15}{s^2 - 4s + 29}$$',
    },
    {
      id: 'g301-t2-q3',
      topicId: 'operational-theorems',
      difficulty: 'calculation',
      question:
        'Find $\\mathcal{L}\\{e^{-3t}\\cos 2t\\}$ with the denominator expanded.',
      options: [
        { id: 'a', text: '$\\dfrac{s - 3}{s^2 - 6s + 13}$' },
        { id: 'b', text: '$\\dfrac{2}{s^2 + 6s + 13}$' },
        { id: 'c', text: '$\\dfrac{s + 3}{s^2 + 6s + 13}$' },
        { id: 'd', text: '$\\dfrac{s + 3}{s^2 + 6s + 5}$' },
      ],
      correctAnswer: 'c',
      explanation:
        '$\\mathcal{L}\\{\\cos 2t\\} = \\dfrac{s}{s^2 + 4}$. Shifting $s \\to s + 3$: $$\\frac{s + 3}{(s + 3)^2 + 4} = \\frac{s + 3}{s^2 + 6s + 9 + 4} = \\frac{s + 3}{s^2 + 6s + 13}$$',
    },
    {
      id: 'g301-t2-q4',
      topicId: 'operational-theorems',
      difficulty: 'calculation',
      question:
        'Find $\\mathcal{L}\\{e^{t}\\sinh 4t\\}$ with the denominator expanded.',
      options: [
        { id: 'a', text: '$\\dfrac{4}{s^2 - 2s + 17}$' },
        { id: 'b', text: '$\\dfrac{4}{s^2 + 2s - 15}$' },
        { id: 'c', text: '$\\dfrac{s - 1}{s^2 - 2s - 15}$' },
        { id: 'd', text: '$\\dfrac{4}{s^2 - 2s - 15}$' },
      ],
      correctAnswer: 'd',
      explanation:
        '$\\mathcal{L}\\{\\sinh 4t\\} = \\dfrac{4}{s^2 - 16}$. Shifting $s \\to s - 1$: $$\\frac{4}{(s - 1)^2 - 16} = \\frac{4}{s^2 - 2s + 1 - 16} = \\frac{4}{s^2 - 2s - 15}$$',
    },
    {
      id: 'g301-t2-q5',
      topicId: 'operational-theorems',
      difficulty: 'calculation',
      question:
        'Find $\\mathcal{L}\\{e^{-4t}\\cosh 2t\\}$ with the denominator expanded.',
      options: [
        { id: 'a', text: '$\\dfrac{s + 4}{s^2 + 8s + 12}$' },
        { id: 'b', text: '$\\dfrac{s + 4}{s^2 + 8s + 20}$' },
        { id: 'c', text: '$\\dfrac{2}{s^2 + 8s + 12}$' },
        { id: 'd', text: '$\\dfrac{s - 4}{s^2 - 8s + 12}$' },
      ],
      correctAnswer: 'a',
      explanation:
        '$\\mathcal{L}\\{\\cosh 2t\\} = \\dfrac{s}{s^2 - 4}$. Shifting $s \\to s + 4$: $$\\frac{s + 4}{(s + 4)^2 - 4} = \\frac{s + 4}{s^2 + 8s + 16 - 4} = \\frac{s + 4}{s^2 + 8s + 12}$$',
    },
    {
      id: 'g301-t2-q6',
      topicId: 'operational-theorems',
      difficulty: 'calculation',
      question:
        'Using Theorem 2 ($\\mathcal{L}\\{t f(t)\\} = -\\dfrac{d}{ds}F(s)$), calculate $\\mathcal{L}\\{t\\sin 3t\\}$.',
      options: [
        { id: 'a', text: '$\\dfrac{3s}{(s^2 + 9)^2}$' },
        { id: 'b', text: '$\\dfrac{6s}{(s^2 + 9)^2}$' },
        { id: 'c', text: '$-\\dfrac{6s}{(s^2 + 9)^2}$' },
        { id: 'd', text: '$\\dfrac{s^2 - 9}{(s^2 + 9)^2}$' },
      ],
      correctAnswer: 'b',
      explanation:
        '$F(s) = \\dfrac{3}{s^2 + 9}$. Differentiating: $$F\'(s) = \\frac{-3(2s)}{(s^2 + 9)^2} = \\frac{-6s}{(s^2 + 9)^2} \\implies -F\'(s) = \\frac{6s}{(s^2 + 9)^2}$$',
    },
    {
      id: 'g301-t2-q7',
      topicId: 'operational-theorems',
      difficulty: 'calculation',
      question:
        'Calculate $\\mathcal{L}\\{t\\cos 5t\\}$.',
      options: [
        { id: 'a', text: '$\\dfrac{25 - s^2}{(s^2 + 25)^2}$' },
        { id: 'b', text: '$\\dfrac{s^2 + 25}{(s^2 + 25)^2}$' },
        { id: 'c', text: '$\\dfrac{s^2 - 25}{(s^2 + 25)^2}$' },
        { id: 'd', text: '$\\dfrac{10s}{(s^2 + 25)^2}$' },
      ],
      correctAnswer: 'c',
      explanation:
        '$F(s) = \\dfrac{s}{s^2 + 25}$. By the quotient rule: $$F\'(s) = \\frac{(s^2 + 25)(1) - s(2s)}{(s^2 + 25)^2} = \\frac{25 - s^2}{(s^2 + 25)^2} \\implies -F\'(s) = \\frac{s^2 - 25}{(s^2 + 25)^2}$$',
    },
    {
      id: 'g301-t2-q8',
      topicId: 'operational-theorems',
      difficulty: 'calculation',
      question:
        'Calculate $\\mathcal{L}\\{t\\sinh 4t\\}$.',
      options: [
        { id: 'a', text: '$\\dfrac{8s}{(s^2 - 16)^2}$' },
        { id: 'b', text: '$\\dfrac{4s}{(s^2 - 16)^2}$' },
        { id: 'c', text: '$\\dfrac{8s}{(s^2 + 16)^2}$' },
        { id: 'd', text: '$\\dfrac{s^2 + 16}{(s^2 - 16)^2}$' },
      ],
      correctAnswer: 'a',
      explanation:
        '$F(s) = \\dfrac{4}{s^2 - 16}$, so $F\'(s) = \\dfrac{-8s}{(s^2 - 16)^2}$ and $-F\'(s) = \\dfrac{8s}{(s^2 - 16)^2}$.',
    },
    {
      id: 'g301-t2-q9',
      topicId: 'operational-theorems',
      difficulty: 'calculation',
      question:
        'Calculate $\\mathcal{L}\\{t^2\\sin 2t\\}$ using $\\mathcal{L}\\{t^2 f(t)\\} = \\dfrac{d^2}{ds^2}F(s)$.',
      options: [
        { id: 'a', text: '$\\dfrac{4(3s^2 + 4)}{(s^2 + 4)^3}$' },
        { id: 'b', text: '$\\dfrac{4(3s^2 - 4)}{(s^2 + 4)^3}$' },
        { id: 'c', text: '$\\dfrac{4(4 - 3s^2)}{(s^2 + 4)^3}$' },
        { id: 'd', text: '$\\dfrac{12s^2}{(s^2 + 4)^3}$' },
      ],
      correctAnswer: 'b',
      explanation:
        'First $\\mathcal{L}\\{t\\sin 2t\\} = \\dfrac{4s}{(s^2 + 4)^2}$. Apply $-\\dfrac{d}{ds}$ again: $$-\\frac{4(s^2 + 4)^2 - 4s \\cdot 2(s^2 + 4)(2s)}{(s^2 + 4)^4} = -\\frac{4(s^2 + 4 - 4s^2)}{(s^2 + 4)^3} = \\frac{4(3s^2 - 4)}{(s^2 + 4)^3}$$',
    },
    {
      id: 'g301-t2-q10',
      topicId: 'operational-theorems',
      difficulty: 'calculation',
      question:
        'Combine Theorem 1 and Theorem 2 to find $\\mathcal{L}\\{t e^{-3t}\\sin 2t\\}$.',
      options: [
        { id: 'a', text: '$\\dfrac{4(s - 3)}{[(s - 3)^2 + 4]^2}$' },
        { id: 'b', text: '$\\dfrac{2(s + 3)}{[(s + 3)^2 + 4]^2}$' },
        { id: 'c', text: '$\\dfrac{4(s + 3)}{[(s + 3)^2 + 4]^2}$' },
        { id: 'd', text: '$\\dfrac{(s + 3)^2 - 4}{[(s + 3)^2 + 4]^2}$' },
      ],
      correctAnswer: 'c',
      explanation:
        'First find $\\mathcal{L}\\{t\\sin 2t\\} = \\dfrac{4s}{(s^2 + 4)^2}$. Then apply the First Shift Theorem ($s \\to s + 3$): $$\\mathcal{L}\\{t e^{-3t}\\sin 2t\\} = \\frac{4(s + 3)}{[(s + 3)^2 + 4]^2}$$',
    },
    {
      id: 'g301-t2-q11',
      topicId: 'operational-theorems',
      difficulty: 'calculation',
      question:
        'Evaluate $\\mathcal{L}\\{t e^{2t}\\cos 3t\\}$.',
      options: [
        { id: 'a', text: '$\\dfrac{(s - 2)^2 + 9}{[(s - 2)^2 + 9]^2}$' },
        { id: 'b', text: '$\\dfrac{(s + 2)^2 - 9}{[(s + 2)^2 + 9]^2}$' },
        { id: 'c', text: '$\\dfrac{6(s - 2)}{[(s - 2)^2 + 9]^2}$' },
        { id: 'd', text: '$\\dfrac{(s - 2)^2 - 9}{[(s - 2)^2 + 9]^2}$' },
      ],
      correctAnswer: 'd',
      explanation:
        '$\\mathcal{L}\\{t\\cos 3t\\} = \\dfrac{s^2 - 9}{(s^2 + 9)^2}$. Shifting $s \\to s - 2$ yields $\\dfrac{(s - 2)^2 - 9}{[(s - 2)^2 + 9]^2}$.',
    },
    {
      id: 'g301-t2-q12',
      topicId: 'operational-theorems',
      difficulty: 'calculation',
      question:
        'Find $\\mathcal{L}\\{\\sin^2 3t\\}$ simplified as a single fraction.',
      options: [
        { id: 'a', text: '$\\dfrac{18}{s(s^2 + 36)}$' },
        { id: 'b', text: '$\\dfrac{36}{s(s^2 + 36)}$' },
        { id: 'c', text: '$\\dfrac{s^2 + 18}{s(s^2 + 36)}$' },
        { id: 'd', text: '$\\dfrac{9}{s(s^2 + 9)}$' },
      ],
      correctAnswer: 'a',
      explanation:
        'Use $\\sin^2 3t = \\dfrac{1 - \\cos 6t}{2}$: $$\\mathcal{L}\\{\\sin^2 3t\\} = \\frac{1}{2}\\left(\\frac{1}{s} - \\frac{s}{s^2 + 36}\\right) = \\frac{1}{2}\\cdot\\frac{36}{s(s^2 + 36)} = \\frac{18}{s(s^2 + 36)}$$',
    },
    {
      id: 'g301-t2-q13',
      topicId: 'operational-theorems',
      difficulty: 'calculation',
      question:
        'Find $\\mathcal{L}\\{\\cos^2 2t\\}$ simplified as a single fraction.',
      options: [
        { id: 'a', text: '$\\dfrac{8}{s(s^2 + 16)}$' },
        { id: 'b', text: '$\\dfrac{s^2 + 8}{s(s^2 + 16)}$' },
        { id: 'c', text: '$\\dfrac{s^2 + 16}{s(s^2 + 16)}$' },
        { id: 'd', text: '$\\dfrac{2s^2 + 16}{s(s^2 + 16)}$' },
      ],
      correctAnswer: 'b',
      explanation:
        'Use $\\cos^2 2t = \\dfrac{1 + \\cos 4t}{2}$: $$\\frac{1}{2}\\left(\\frac{1}{s} + \\frac{s}{s^2 + 16}\\right) = \\frac{1}{2}\\cdot\\frac{2s^2 + 16}{s(s^2 + 16)} = \\frac{s^2 + 8}{s(s^2 + 16)}$$',
    },
    {
      id: 'g301-t2-q14',
      topicId: 'operational-theorems',
      difficulty: 'calculation',
      question:
        'Using Theorem 3 ($\\mathcal{L}\\left\\{\\dfrac{f(t)}{t}\\right\\} = \\int_s^\\infty F(u)\\,du$), evaluate $\\mathcal{L}\\left\\{\\dfrac{e^{-2t} - e^{-7t}}{t}\\right\\}$.',
      options: [
        { id: 'a', text: '$\\ln\\left(\\dfrac{s + 2}{s + 7}\\right)$' },
        { id: 'b', text: '$\\ln\\left(\\dfrac{s - 7}{s - 2}\\right)$' },
        { id: 'c', text: '$\\ln\\left(\\dfrac{s + 7}{s + 2}\\right)$' },
        { id: 'd', text: '$\\dfrac{1}{2}\\ln\\left(\\dfrac{s + 7}{s + 2}\\right)$' },
      ],
      correctAnswer: 'c',
      explanation:
        '$$\\int_s^\\infty \\left(\\frac{1}{u + 2} - \\frac{1}{u + 7}\\right)du = \\left[\\ln\\left(\\frac{u + 2}{u + 7}\\right)\\right]_s^\\infty = 0 - \\ln\\left(\\frac{s + 2}{s + 7}\\right) = \\ln\\left(\\frac{s + 7}{s + 2}\\right)$$',
    },
    {
      id: 'g301-t2-q15',
      topicId: 'operational-theorems',
      difficulty: 'calculation',
      question:
        'Evaluate $\\mathcal{L}\\left\\{\\dfrac{1 - \\cos 4t}{t}\\right\\}$ using Theorem 3.',
      options: [
        { id: 'a', text: '$\\ln\\left(\\dfrac{s^2 + 16}{s^2}\\right)$' },
        { id: 'b', text: '$\\dfrac{1}{2}\\ln\\left(\\dfrac{s^2}{s^2 + 16}\\right)$' },
        { id: 'c', text: '$\\arctan\\left(\\dfrac{4}{s}\\right)$' },
        { id: 'd', text: '$\\dfrac{1}{2}\\ln\\left(\\dfrac{s^2 + 16}{s^2}\\right)$' },
      ],
      correctAnswer: 'd',
      explanation:
        '$$\\int_s^\\infty \\left(\\frac{1}{u} - \\frac{u}{u^2 + 16}\\right)du = \\left[\\ln u - \\frac{1}{2}\\ln(u^2 + 16)\\right]_s^\\infty = \\left[\\frac{1}{2}\\ln\\left(\\frac{u^2}{u^2 + 16}\\right)\\right]_s^\\infty = \\frac{1}{2}\\ln\\left(\\frac{s^2 + 16}{s^2}\\right)$$',
    },
  ],
};
