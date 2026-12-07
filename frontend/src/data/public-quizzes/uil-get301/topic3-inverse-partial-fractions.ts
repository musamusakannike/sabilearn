import { PublicQuizTopic } from '@/types/public-quiz';

export const topic3InversePartialFractions: PublicQuizTopic = {
  id: 'inverse-partial-fractions',
  title: 'Inverse Laplace Transforms & Partial Fractions',
  shortTitle: 'Inverse & Partial Fractions',
  description:
    'Inverting standard forms and shifted expressions, Heaviside cover-up for distinct linear factors, repeated linear factors via [s^2] and [CT] equating, irreducible quadratics, and completing the square.',
  icon: 'Scale',
  accent: 'emerald',
  questions: [
    {
      id: 'g301-t3-q1',
      topicId: 'inverse-partial-fractions',
      difficulty: 'calculation',
      question:
        'Find the inverse Laplace transform $\\mathcal{L}^{-1}\\left\\{\\dfrac{4}{2s - 10}\\right\\}$.',
      options: [
        { id: 'a', text: '$2e^{5t}$' },
        { id: 'b', text: '$4e^{10t}$' },
        { id: 'c', text: '$2e^{-5t}$' },
        { id: 'd', text: '$\\dfrac{1}{2}e^{5t}$' },
      ],
      correctAnswer: 'a',
      explanation:
        'Factor $2$ from the denominator: $$\\frac{4}{2s - 10} = \\frac{2}{s - 5} \\implies \\mathcal{L}^{-1}\\left\\{\\frac{2}{s - 5}\\right\\} = 2e^{5t}$$',
    },
    {
      id: 'g301-t3-q2',
      topicId: 'inverse-partial-fractions',
      difficulty: 'calculation',
      question:
        'Evaluate $\\mathcal{L}^{-1}\\left\\{\\dfrac{3s + 12}{s^2 + 16}\\right\\}$.',
      options: [
        { id: 'a', text: '$3\\cos 4t + 12\\sin 4t$' },
        { id: 'b', text: '$3\\cos 4t + 3\\sin 4t$' },
        { id: 'c', text: '$3\\cos 16t + 3\\sin 16t$' },
        { id: 'd', text: '$3\\cosh 4t + 3\\sinh 4t$' },
      ],
      correctAnswer: 'b',
      explanation:
        'Split the numerator: $$\\frac{3s}{s^2 + 4^2} + 3\\cdot\\frac{4}{s^2 + 4^2} \\xrightarrow{\\mathcal{L}^{-1}} 3\\cos 4t + 3\\sin 4t$$',
    },
    {
      id: 'g301-t3-q3',
      topicId: 'inverse-partial-fractions',
      difficulty: 'calculation',
      question:
        'Find $\\mathcal{L}^{-1}\\left\\{\\dfrac{12}{(s + 5)^4}\\right\\}$.',
      options: [
        { id: 'a', text: '$12t^3 e^{-5t}$' },
        { id: 'b', text: '$2t^4 e^{-5t}$' },
        { id: 'c', text: '$2t^3 e^{-5t}$' },
        { id: 'd', text: '$2t^3 e^{5t}$' },
      ],
      correctAnswer: 'c',
      explanation:
        'Since $\\mathcal{L}^{-1}\\left\\{\\dfrac{3!}{s^4}\\right\\} = t^3$ and $3! = 6$: $$\\mathcal{L}^{-1}\\left\\{2\\cdot\\frac{6}{(s + 5)^4}\\right\\} = 2t^3 e^{-5t}$$',
    },
    {
      id: 'g301-t3-q4',
      topicId: 'inverse-partial-fractions',
      difficulty: 'calculation',
      question:
        'Calculate $\\mathcal{L}^{-1}\\left\\{\\dfrac{15}{(s - 2)^2 + 9}\\right\\}$.',
      options: [
        { id: 'a', text: '$15e^{2t}\\sin 3t$' },
        { id: 'b', text: '$5e^{-2t}\\sin 3t$' },
        { id: 'c', text: '$5e^{2t}\\cos 3t$' },
        { id: 'd', text: '$5e^{2t}\\sin 3t$' },
      ],
      correctAnswer: 'd',
      explanation:
        'Rewrite as $5\\cdot\\dfrac{3}{(s - 2)^2 + 3^2}$. By the First Shift Theorem in reverse ($s - 2 \\leftrightarrow e^{2t}$), this inverts to $5e^{2t}\\sin 3t$.',
    },
    {
      id: 'g301-t3-q5',
      topicId: 'inverse-partial-fractions',
      difficulty: 'calculation',
      question:
        'Use partial fractions (Heaviside cover-up) to find $\\mathcal{L}^{-1}\\left\\{\\dfrac{7s - 1}{s^2 - s - 6}\\right\\}$.',
      options: [
        { id: 'a', text: '$4e^{3t} + 3e^{-2t}$' },
        { id: 'b', text: '$3e^{3t} + 4e^{-2t}$' },
        { id: 'c', text: '$4e^{3t} - 3e^{-2t}$' },
        { id: 'd', text: '$4e^{-3t} + 3e^{2t}$' },
      ],
      correctAnswer: 'a',
      explanation:
        'Factor $s^2 - s - 6 = (s - 3)(s + 2)$. Cover-up: $A = \\dfrac{7(3) - 1}{3 + 2} = \\dfrac{20}{5} = 4$; $B = \\dfrac{7(-2) - 1}{-2 - 3} = \\dfrac{-15}{-5} = 3$. Thus $\\mathcal{L}^{-1} = 4e^{3t} + 3e^{-2t}$.',
    },
    {
      id: 'g301-t3-q6',
      topicId: 'inverse-partial-fractions',
      difficulty: 'calculation',
      question:
        'Find $\\mathcal{L}^{-1}\\left\\{\\dfrac{6s + 12}{s(s + 3)}\\right\\}$.',
      options: [
        { id: 'a', text: '$2 + 4e^{-3t}$' },
        { id: 'b', text: '$4 + 2e^{-3t}$' },
        { id: 'c', text: '$4 - 2e^{-3t}$' },
        { id: 'd', text: '$4e^t + 2e^{-3t}$' },
      ],
      correctAnswer: 'b',
      explanation:
        '$\\dfrac{6s + 12}{s(s + 3)} = \\dfrac{A}{s} + \\dfrac{B}{s + 3}$. At $s = 0$: $A = \\dfrac{12}{3} = 4$. At $s = -3$: $B = \\dfrac{-18 + 12}{-3} = 2$. Inverting gives $4 + 2e^{-3t}$.',
    },
    {
      id: 'g301-t3-q7',
      topicId: 'inverse-partial-fractions',
      difficulty: 'calculation',
      question:
        'In the partial fraction decomposition $\\dfrac{4s + 14}{(s + 1)(s - 2)(s + 3)} = \\dfrac{A}{s + 1} + \\dfrac{B}{s - 2} + \\dfrac{C}{s + 3}$, find $A, B,$ and $C$ using Heaviside cover-up.',
      options: [
        { id: 'a', text: '$A = -\\dfrac{5}{3},\\; B = \\dfrac{22}{15},\\; C = \\dfrac{1}{5}$' },
        { id: 'b', text: '$A = \\dfrac{5}{3},\\; B = -\\dfrac{22}{15},\\; C = \\dfrac{1}{5}$' },
        { id: 'c', text: '$A = -\\dfrac{5}{3},\\; B = \\dfrac{11}{5},\\; C = -\\dfrac{1}{5}$' },
        { id: 'd', text: '$A = -\\dfrac{5}{3},\\; B = \\dfrac{22}{15},\\; C = -\\dfrac{1}{5}$' },
      ],
      correctAnswer: 'a',
      explanation:
        'At $s = -1$: $A = \\dfrac{10}{(-3)(2)} = -\\dfrac{5}{3}$. At $s = 2$: $B = \\dfrac{22}{(3)(5)} = \\dfrac{22}{15}$. At $s = -3$: $C = \\dfrac{2}{(-2)(-5)} = \\dfrac{1}{5}$.',
    },
    {
      id: 'g301-t3-q8',
      topicId: 'inverse-partial-fractions',
      difficulty: 'calculation',
      question:
        'Find $\\mathcal{L}^{-1}\\left\\{\\dfrac{5s + 7}{(s + 2)^2}\\right\\}$.',
      options: [
        { id: 'a', text: '$e^{-2t}(5 + 3t)$' },
        { id: 'b', text: '$e^{2t}(5 - 3t)$' },
        { id: 'c', text: '$e^{-2t}(5 - 3t)$' },
        { id: 'd', text: '$e^{-2t}(5 + 7t)$' },
      ],
      correctAnswer: 'c',
      explanation:
        'Write $5s + 7 = 5(s + 2) - 3$: $$\\frac{5}{s + 2} - \\frac{3}{(s + 2)^2} \\xrightarrow{\\mathcal{L}^{-1}} 5e^{-2t} - 3t e^{-2t} = e^{-2t}(5 - 3t)$$',
    },
    {
      id: 'g301-t3-q9',
      topicId: 'inverse-partial-fractions',
      difficulty: 'calculation',
      question:
        'Evaluate $\\mathcal{L}^{-1}\\left\\{\\dfrac{9}{s^2(s + 3)}\\right\\}$.',
      options: [
        { id: 'a', text: '$3t + 1 - e^{-3t}$' },
        { id: 'b', text: '$3t - 1 + e^{-3t}$' },
        { id: 'c', text: '$9t - 3 + 3e^{-3t}$' },
        { id: 'd', text: '$3t - 1 - e^{-3t}$' },
      ],
      correctAnswer: 'b',
      explanation:
        '$\\dfrac{9}{s^2(s + 3)} = \\dfrac{A}{s} + \\dfrac{B}{s^2} + \\dfrac{C}{s + 3}$. Cover-up: $B = \\dfrac{9}{3} = 3$, $C = \\dfrac{9}{(-3)^2} = 1$. Equating $[s^2]$: $A + C = 0 \\implies A = -1$. Inverting gives $-1 + 3t + e^{-3t}$.',
    },
    {
      id: 'g301-t3-q10',
      topicId: 'inverse-partial-fractions',
      difficulty: 'calculation',
      question:
        'Find $\\mathcal{L}^{-1}\\left\\{\\dfrac{s^2 + 2s + 5}{(s + 1)(s - 1)^2}\\right\\}$.',
      options: [
        { id: 'a', text: '$e^{-t} + 4t e^{t}$' },
        { id: 'b', text: '$e^{-t} + 2e^{t} + 4t e^{t}$' },
        { id: 'c', text: '$e^{t} + 4t e^{-t}$' },
        { id: 'd', text: '$e^{-t} - e^{t} + 4t e^{t}$' },
      ],
      correctAnswer: 'a',
      explanation:
        'Set $\\dfrac{A}{s + 1} + \\dfrac{B}{s - 1} + \\dfrac{C}{(s - 1)^2}$. At $s = -1$: $A = \\dfrac{1 - 2 + 5}{(-2)^2} = 1$. At $s = 1$: $C = \\dfrac{1 + 2 + 5}{2} = 4$. Equating $[s^2]$: $1 = A + B \\implies B = 0$. Inverting gives $e^{-t} + 4t e^t$.',
    },
    {
      id: 'g301-t3-q11',
      topicId: 'inverse-partial-fractions',
      difficulty: 'calculation',
      question:
        'Complete the square to find $\\mathcal{L}^{-1}\\left\\{\\dfrac{3s + 11}{s^2 + 6s + 13}\\right\\}$.',
      options: [
        { id: 'a', text: '$e^{-3t}(3\\cos 2t + 2\\sin 2t)$' },
        { id: 'b', text: '$e^{-3t}(3\\cos 2t + \\sin 2t)$' },
        { id: 'c', text: '$e^{3t}(3\\cos 2t + \\sin 2t)$' },
        { id: 'd', text: '$e^{-3t}(3\\cos 4t + \\sin 4t)$' },
      ],
      correctAnswer: 'b',
      explanation:
        '$s^2 + 6s + 13 = (s + 3)^2 + 4$. Rewrite numerator: $3s + 11 = 3(s + 3) + 2$: $$\\frac{3(s + 3)}{(s + 3)^2 + 2^2} + \\frac{2}{(s + 3)^2 + 2^2} \\xrightarrow{\\mathcal{L}^{-1}} e^{-3t}(3\\cos 2t + \\sin 2t)$$',
    },
    {
      id: 'g301-t3-q12',
      topicId: 'inverse-partial-fractions',
      difficulty: 'calculation',
      question:
        'Complete the square to evaluate $\\mathcal{L}^{-1}\\left\\{\\dfrac{4s - 2}{s^2 - 4s + 29}\\right\\}$.',
      options: [
        { id: 'a', text: '$e^{2t}\\left(4\\cos 5t + \\dfrac{6}{5}\\sin 5t\\right)$' },
        { id: 'b', text: '$e^{2t}\\left(4\\cos 5t - \\dfrac{2}{5}\\sin 5t\\right)$' },
        { id: 'c', text: '$e^{-2t}\\left(4\\cos 5t + \\dfrac{6}{5}\\sin 5t\\right)$' },
        { id: 'd', text: '$e^{2t}(4\\cos 5t + 6\\sin 5t)$' },
      ],
      correctAnswer: 'a',
      explanation:
        '$s^2 - 4s + 29 = (s - 2)^2 + 25$. Rewrite $4s - 2 = 4(s - 2) + 6$: $$\\frac{4(s - 2)}{(s - 2)^2 + 5^2} + \\frac{6}{5}\\cdot\\frac{5}{(s - 2)^2 + 5^2} \\xrightarrow{\\mathcal{L}^{-1}} e^{2t}\\left(4\\cos 5t + \\frac{6}{5}\\sin 5t\\right)$$',
    },
    {
      id: 'g301-t3-q13',
      topicId: 'inverse-partial-fractions',
      difficulty: 'calculation',
      question:
        'Find $\\mathcal{L}^{-1}\\left\\{\\dfrac{s^2 + 9s + 9}{(s + 1)(s^2 + 9)}\\right\\}$.',
      options: [
        { id: 'a', text: '$\\dfrac{1}{10}e^{-t} + \\dfrac{9}{10}\\cos 3t + 3\\sin 3t$' },
        { id: 'b', text: '$\\dfrac{1}{10}e^{-t} + \\dfrac{9}{10}\\cos 3t + \\dfrac{27}{10}\\sin 3t$' },
        { id: 'c', text: '$\\dfrac{1}{10}e^{-t} + \\dfrac{9}{10}\\cos 3t + \\dfrac{81}{10}\\sin 3t$' },
        { id: 'd', text: '$e^{-t} + 3\\sin 3t$' },
      ],
      correctAnswer: 'b',
      explanation:
        'Using $\\dfrac{A}{s + 1} + \\dfrac{Bs + C}{s^2 + 9}$: at $s = -1$, $A = \\dfrac{1 - 9 + 9}{1 + 9} = \\dfrac{1}{10}$. Equating $[s^2]$: $1 = A + B \\implies B = \\dfrac{9}{10}$. Equating $[CT]$: $9 = 9A + C \\implies C = 9 - \\dfrac{9}{10} = \\dfrac{81}{10}$. Dividing $C$ by $\\omega = 3$ gives $\\dfrac{27}{10}\\sin 3t$, so the inverse is $\\dfrac{1}{10}e^{-t} + \\dfrac{9}{10}\\cos 3t + \\dfrac{27}{10}\\sin 3t$.',
    },
    {
      id: 'g301-t3-q14',
      topicId: 'inverse-partial-fractions',
      difficulty: 'calculation',
      question:
        'Find $\\mathcal{L}^{-1}\\left\\{\\dfrac{3s^2 + 2s + 12}{(s - 1)(s^2 + 4)}\\right\\}$ using $\\dfrac{A}{s - 1} + \\dfrac{Bs + C}{s^2 + 4}$.',
      options: [
        { id: 'a', text: '$\\dfrac{17}{5}e^t - \\dfrac{2}{5}\\cos 2t + \\dfrac{4}{5}\\sin 2t$' },
        { id: 'b', text: '$\\dfrac{17}{5}e^t - \\dfrac{2}{5}\\cos 2t + \\dfrac{8}{5}\\sin 2t$' },
        { id: 'c', text: '$\\dfrac{17}{5}e^t + \\dfrac{2}{5}\\cos 2t + \\dfrac{4}{5}\\sin 2t$' },
        { id: 'd', text: '$3e^t + \\sin 2t$' },
      ],
      correctAnswer: 'a',
      explanation:
        'At $s = 1$: $A = \\dfrac{3 + 2 + 12}{5} = \\dfrac{17}{5}$. $[s^2]$: $3 = A + B \\implies B = -\\dfrac{2}{5}$. $[CT]$: $12 = 4A - C \\implies C = \\dfrac{68}{5} - 12 = \\dfrac{8}{5}$. Inverting $\\dfrac{C}{s^2 + 4}$ gives $\\dfrac{8/5}{2}\\sin 2t = \\dfrac{4}{5}\\sin 2t$.',
    },
    {
      id: 'g301-t3-q15',
      topicId: 'inverse-partial-fractions',
      difficulty: 'calculation',
      question:
        'Find $\\mathcal{L}^{-1}\\left\\{\\dfrac{5s + 4}{s(s^2 + 4)}\\right\\}$.',
      options: [
        { id: 'a', text: '$1 - \\cos 2t + 5\\sin 2t$' },
        { id: 'b', text: '$1 + \\cos 2t + \\dfrac{5}{2}\\sin 2t$' },
        { id: 'c', text: '$1 - \\cos 2t + \\dfrac{5}{2}\\sin 2t$' },
        { id: 'd', text: '$4 - 4\\cos 2t + \\dfrac{5}{2}\\sin 2t$' },
      ],
      correctAnswer: 'c',
      explanation:
        '$\\dfrac{5s + 4}{s(s^2 + 4)} = \\dfrac{A}{s} + \\dfrac{Bs + C}{s^2 + 4}$. At $s = 0$: $A = \\dfrac{4}{4} = 1$. $[s^2]$: $0 = A + B \\implies B = -1$. $[s^1]$: $5 = C$. Inverting: $1 - \\cos 2t + \\dfrac{5}{2}\\sin 2t$.',
    },
  ],
};
