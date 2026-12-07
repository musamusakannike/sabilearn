import { PublicQuizTopic } from '@/types/public-quiz';

export const topic4DifferentialEquations: PublicQuizTopic = {
  id: 'differential-equations',
  title: 'Solving Differential Equations & Systems',
  shortTitle: 'Differential Equations',
  description:
    'Transforming derivatives with initial conditions, solving 1st-order ODEs, 2nd-order ODEs with real/repeated/complex roots and oscillatory inputs, and simultaneous differential equations.',
  icon: 'FileSpreadsheet',
  accent: 'orange',
  questions: [
    {
      id: 'g301-t4-q1',
      topicId: 'differential-equations',
      difficulty: 'calculation',
      question:
        'Given $x(0) = 3$ and $x\'(0) = -4$, find the Laplace transform of $\\dfrac{d^2x}{dt^2} + 5\\dfrac{dx}{dt} + 6x$ in terms of $\\bar{x} = \\mathcal{L}\\{x\\}$.',
      options: [
        { id: 'a', text: '$(s^2 + 5s + 6)\\bar{x} - 3s - 11$' },
        { id: 'b', text: '$(s^2 + 5s + 6)\\bar{x} - 3s - 19$' },
        { id: 'c', text: '$(s^2 + 5s + 6)\\bar{x} - 3s + 11$' },
        { id: 'd', text: '$(s^2 + 5s + 6)\\bar{x} + 3s + 11$' },
      ],
      correctAnswer: 'a',
      explanation:
        '$\\mathcal{L}\\{x\'\'\\} = s^2\\bar{x} - 3s - (-4) = s^2\\bar{x} - 3s + 4$, and $5\\mathcal{L}\\{x\'\\} = 5(s\\bar{x} - 3) = 5s\\bar{x} - 15$. Summing: $(s^2 + 5s + 6)\\bar{x} - 3s - 11$.',
    },
    {
      id: 'g301-t4-q2',
      topicId: 'differential-equations',
      difficulty: 'calculation',
      question:
        'Solve $\\dfrac{dx}{dt} + 2x = 6$, given that $x(0) = 5$.',
      options: [
        { id: 'a', text: '$x(t) = 3 + 5e^{-2t}$' },
        { id: 'b', text: '$x(t) = 3 + 2e^{-2t}$' },
        { id: 'c', text: '$x(t) = 2 + 3e^{-2t}$' },
        { id: 'd', text: '$x(t) = 3 + 2e^{2t}$' },
      ],
      correctAnswer: 'b',
      explanation:
        '$(s + 2)\\bar{x} - 5 = \\dfrac{6}{s} \\implies \\bar{x} = \\dfrac{5s + 6}{s(s + 2)} = \\dfrac{3}{s} + \\dfrac{2}{s + 2}$. Inverting gives $x(t) = 3 + 2e^{-2t}$.',
    },
    {
      id: 'g301-t4-q3',
      topicId: 'differential-equations',
      difficulty: 'calculation',
      question:
        'Solve $\\dfrac{dx}{dt} - 3x = 12$, given that $x(0) = 1$.',
      options: [
        { id: 'a', text: '$x(t) = 5e^{3t} + 4$' },
        { id: 'b', text: '$x(t) = 4e^{3t} - 3$' },
        { id: 'c', text: '$x(t) = 5e^{3t} - 4$' },
        { id: 'd', text: '$x(t) = 5e^{-3t} - 4$' },
      ],
      correctAnswer: 'c',
      explanation:
        '$(s - 3)\\bar{x} - 1 = \\dfrac{12}{s} \\implies \\bar{x} = \\dfrac{s + 12}{s(s - 3)} = -\\dfrac{4}{s} + \\dfrac{5}{s - 3}$. Inverting gives $x(t) = 5e^{3t} - 4$.',
    },
    {
      id: 'g301-t4-q4',
      topicId: 'differential-equations',
      difficulty: 'calculation',
      question:
        'Solve $\\dfrac{dx}{dt} + 4x = 14e^{3t}$, given that $x(0) = 6$.',
      options: [
        { id: 'a', text: '$x(t) = 4e^{3t} + 2e^{-4t}$' },
        { id: 'b', text: '$x(t) = 2e^{3t} - 4e^{-4t}$' },
        { id: 'c', text: '$x(t) = 2e^{-3t} + 4e^{4t}$' },
        { id: 'd', text: '$x(t) = 2e^{3t} + 4e^{-4t}$' },
      ],
      correctAnswer: 'd',
      explanation:
        '$(s + 4)\\bar{x} - 6 = \\dfrac{14}{s - 3} \\implies \\bar{x} = \\dfrac{6(s - 3) + 14}{(s + 4)(s - 3)} = \\dfrac{6s - 4}{(s + 4)(s - 3)} = \\dfrac{4}{s + 4} + \\dfrac{2}{s - 3}$. Thus $x(t) = 2e^{3t} + 4e^{-4t}$.',
    },
    {
      id: 'g301-t4-q5',
      topicId: 'differential-equations',
      difficulty: 'calculation',
      question:
        'Solve $\\dfrac{dx}{dt} + 2x = 5\\sin t$, given that $x(0) = 1$.',
      options: [
        { id: 'a', text: '$x(t) = 2e^{-2t} + 2\\sin t - \\cos t$' },
        { id: 'b', text: '$x(t) = 2e^{-2t} - 2\\sin t + \\cos t$' },
        { id: 'c', text: '$x(t) = e^{-2t} + 2\\sin t - \\cos t$' },
        { id: 'd', text: '$x(t) = 2e^{2t} + 2\\sin t - \\cos t$' },
      ],
      correctAnswer: 'a',
      explanation:
        '$(s + 2)\\bar{x} - 1 = \\dfrac{5}{s^2 + 1} \\implies \\bar{x} = \\dfrac{s^2 + 6}{(s + 2)(s^2 + 1)} = \\dfrac{2}{s + 2} + \\dfrac{-s + 2}{s^2 + 1}$. Inverting gives $x(t) = 2e^{-2t} - \\cos t + 2\\sin t$.',
    },
    {
      id: 'g301-t4-q6',
      topicId: 'differential-equations',
      difficulty: 'calculation',
      question:
        'Solve $\\dfrac{d^2x}{dt^2} - 5\\dfrac{dx}{dt} + 6x = 0$, given $x(0) = 4$ and $x\'(0) = 9$.',
      options: [
        { id: 'a', text: '$x(t) = e^{2t} + 3e^{3t}$' },
        { id: 'b', text: '$x(t) = 3e^{2t} + e^{3t}$' },
        { id: 'c', text: '$x(t) = 3e^{-2t} + e^{-3t}$' },
        { id: 'd', text: '$x(t) = 5e^{2t} - e^{3t}$' },
      ],
      correctAnswer: 'b',
      explanation:
        '$(s^2 - 5s + 6)\\bar{x} - 4s - 9 + 20 = 0 \\implies \\bar{x} = \\dfrac{4s - 11}{(s - 2)(s - 3)} = \\dfrac{3}{s - 2} + \\dfrac{1}{s - 3}$. Inverting gives $x(t) = 3e^{2t} + e^{3t}$.',
    },
    {
      id: 'g301-t4-q7',
      topicId: 'differential-equations',
      difficulty: 'calculation',
      question:
        'Solve $\\dfrac{d^2x}{dt^2} + 6\\dfrac{dx}{dt} + 9x = 0$, given $x(0) = 2$ and $x\'(0) = -1$.',
      options: [
        { id: 'a', text: '$x(t) = e^{-3t}(2 - 5t)$' },
        { id: 'b', text: '$x(t) = e^{3t}(2 + 5t)$' },
        { id: 'c', text: '$x(t) = e^{-3t}(2 + 5t)$' },
        { id: 'd', text: '$x(t) = e^{-3t}(2 + 11t)$' },
      ],
      correctAnswer: 'c',
      explanation:
        '$(s + 3)^2\\bar{x} - 2s + 1 - 12 = 0 \\implies \\bar{x} = \\dfrac{2s + 11}{(s + 3)^2} = \\dfrac{2(s + 3) + 5}{(s + 3)^2} = \\dfrac{2}{s + 3} + \\dfrac{5}{(s + 3)^2}$. Thus $x(t) = e^{-3t}(2 + 5t)$.',
    },
    {
      id: 'g301-t4-q8',
      topicId: 'differential-equations',
      difficulty: 'calculation',
      question:
        'Solve $\\ddot{x} - 4\\dot{x} + 3x = 4e^{-t}$, given $x(0) = 0$ and $\\dot{x}(0) = 0$.',
      options: [
        { id: 'a', text: '$x(t) = \\dfrac{1}{2}e^{-t} + \\dfrac{1}{4}e^{3t} - \\dfrac{3}{4}e^{t}$' },
        { id: 'b', text: '$x(t) = \\dfrac{1}{2}e^{-t} - e^{t} + \\dfrac{1}{2}e^{3t}$' },
        { id: 'c', text: '$x(t) = e^{-t} - 2e^{t} + e^{3t}$' },
        { id: 'd', text: '$x(t) = \\dfrac{1}{2}e^{-t} + e^{t} - \\dfrac{3}{2}e^{3t}$' },
      ],
      correctAnswer: 'b',
      explanation:
        '$\\bar{x} = \\dfrac{4}{(s + 1)(s - 1)(s - 3)}$. Cover-up: at $s = -1$, $A = \\dfrac{4}{(-2)(-4)} = \\dfrac{1}{2}$; at $s = 1$, $B = \\dfrac{4}{(2)(-2)} = -1$; at $s = 3$, $C = \\dfrac{4}{(4)(2)} = \\dfrac{1}{2}$. Thus $x(t) = \\dfrac{1}{2}e^{-t} - e^t + \\dfrac{1}{2}e^{3t}$.',
    },
    {
      id: 'g301-t4-q9',
      topicId: 'differential-equations',
      difficulty: 'calculation',
      question:
        'Solve $\\dfrac{d^2x}{dt^2} + 2\\dfrac{dx}{dt} + 10x = 0$, given $x(0) = 3$ and $x\'(0) = 3$.',
      options: [
        { id: 'a', text: '$x(t) = e^{-t}(3\\cos 3t + 2\\sin 3t)$' },
        { id: 'b', text: '$x(t) = e^{-t}(3\\cos 3t + \\sin 3t)$' },
        { id: 'c', text: '$x(t) = e^{t}(3\\cos 3t + 2\\sin 3t)$' },
        { id: 'd', text: '$x(t) = e^{-t}(3\\cos 3t - 2\\sin 3t)$' },
      ],
      correctAnswer: 'a',
      explanation:
        '$(s^2 + 2s + 10)\\bar{x} - 3s - 3 - 6 = 0 \\implies \\bar{x} = \\dfrac{3s + 9}{(s + 1)^2 + 9} = \\dfrac{3(s + 1) + 6}{(s + 1)^2 + 3^2}$. Inverting gives $x(t) = e^{-t}(3\\cos 3t + 2\\sin 3t)$.',
    },
    {
      id: 'g301-t4-q10',
      topicId: 'differential-equations',
      difficulty: 'calculation',
      question:
        'Solve the undamped oscillator $\\dfrac{d^2x}{dt^2} + 25x = 0$, given $x(0) = 4$ and $x\'(0) = -15$.',
      options: [
        { id: 'a', text: '$x(t) = 4\\cos 5t + 3\\sin 5t$' },
        { id: 'b', text: '$x(t) = 4\\cos 5t - 15\\sin 5t$' },
        { id: 'c', text: '$x(t) = 4\\cos 5t - 3\\sin 5t$' },
        { id: 'd', text: '$x(t) = 4\\cosh 5t - 3\\sinh 5t$' },
      ],
      correctAnswer: 'c',
      explanation:
        '$(s^2 + 25)\\bar{x} = 4s - 15 \\implies \\bar{x} = \\dfrac{4s}{s^2 + 5^2} - 3\\cdot\\dfrac{5}{s^2 + 5^2} \\xrightarrow{\\mathcal{L}^{-1}} 4\\cos 5t - 3\\sin 5t$.',
    },
    {
      id: 'g301-t4-q11',
      topicId: 'differential-equations',
      difficulty: 'calculation',
      question:
        'For the resonant oscillator $\\dfrac{d^2x}{dt^2} + 9x = 6\\cos 3t$ with $x(0) = 0$ and $x\'(0) = 0$, find $x(t)$.',
      options: [
        { id: 'a', text: '$x(t) = 2t\\sin 3t$' },
        { id: 'b', text: '$x(t) = t\\cos 3t$' },
        { id: 'c', text: '$x(t) = 3t\\sin 3t$' },
        { id: 'd', text: '$x(t) = t\\sin 3t$' },
      ],
      correctAnswer: 'd',
      explanation:
        '$(s^2 + 9)\\bar{x} = \\dfrac{6s}{s^2 + 9} \\implies \\bar{x} = \\dfrac{6s}{(s^2 + 9)^2}$. Recall $\\mathcal{L}\\{t\\sin 3t\\} = \\dfrac{6s}{(s^2 + 9)^2}$, so $x(t) = t\\sin 3t$.',
    },
    {
      id: 'g301-t4-q12',
      topicId: 'differential-equations',
      difficulty: 'calculation',
      question:
        'Solve $\\dfrac{d^2x}{dt^2} + 4x = 12$, given $x(0) = 0$ and $x\'(0) = 0$.',
      options: [
        { id: 'a', text: '$x(t) = 3(1 - \\cos 2t)$' },
        { id: 'b', text: '$x(t) = 3(1 + \\cos 2t)$' },
        { id: 'c', text: '$x(t) = 3(1 - \\sin 2t)$' },
        { id: 'd', text: '$x(t) = 6(1 - \\cos 2t)$' },
      ],
      correctAnswer: 'a',
      explanation:
        '$(s^2 + 4)\\bar{x} = \\dfrac{12}{s} \\implies \\bar{x} = \\dfrac{12}{s(s^2 + 4)} = \\dfrac{3}{s} - \\dfrac{3s}{s^2 + 4}$. Inverting gives $x(t) = 3 - 3\\cos 2t = 3(1 - \\cos 2t)$.',
    },
    {
      id: 'g301-t4-q13',
      topicId: 'differential-equations',
      difficulty: 'calculation',
      question:
        'Given the transformed simultaneous system $s\\bar{x} + 2\\bar{y} = 4$ and $-2\\bar{x} + s\\bar{y} = 0$, solve for $x(t)$ and $y(t)$.',
      options: [
        { id: 'a', text: '$x(t) = 4\\sin 2t,\\; y(t) = 4\\cos 2t$' },
        { id: 'b', text: '$x(t) = 4\\cos 2t,\\; y(t) = 4\\sin 2t$' },
        { id: 'c', text: '$x(t) = 4\\cos 2t,\\; y(t) = 2\\sin 2t$' },
        { id: 'd', text: '$x(t) = 4\\cosh 2t,\\; y(t) = 4\\sinh 2t$' },
      ],
      correctAnswer: 'b',
      explanation:
        'From equation 2, $\\bar{x} = \\dfrac{s}{2}\\bar{y}$. Substitute into equation 1: $\\left(\\dfrac{s^2}{2} + 2\\right)\\bar{y} = 4 \\implies \\bar{y} = \\dfrac{8}{s^2 + 4} = 4\\cdot\\dfrac{2}{s^2 + 4} \\implies y(t) = 4\\sin 2t$. Then $\\bar{x} = \\dfrac{4s}{s^2 + 4} \\implies x(t) = 4\\cos 2t$.',
    },
    {
      id: 'g301-t4-q14',
      topicId: 'differential-equations',
      difficulty: 'calculation',
      question:
        'Solve the simultaneous ODEs $\\dfrac{dx}{dt} + 3y = 0$ and $\\dfrac{dy}{dt} + 3x = 0$, given $x(0) = 5$ and $y(0) = 5$, to find $x(t)$.',
      options: [
        { id: 'a', text: '$x(t) = 5e^{3t}$' },
        { id: 'b', text: '$x(t) = 5\\cos 3t$' },
        { id: 'c', text: '$x(t) = 5e^{-3t}$' },
        { id: 'd', text: '$x(t) = 5\\cosh 3t$' },
      ],
      correctAnswer: 'c',
      explanation:
        'Transforming: $s\\bar{x} + 3\\bar{y} = 5$ and $3\\bar{x} + s\\bar{y} = 5$. By symmetry $\\bar{x} = \\bar{y}$, so $(s + 3)\\bar{x} = 5 \\implies \\bar{x} = \\dfrac{5}{s + 3} \\implies x(t) = 5e^{-3t}$.',
    },
    {
      id: 'g301-t4-q15',
      topicId: 'differential-equations',
      difficulty: 'calculation',
      question:
        'Solve the simultaneous ODEs $\\dfrac{dx}{dt} + 2x - 2y = 0$ and $\\dfrac{dy}{dt} + 2y - 2x = 0$, given $x(0) = 6$ and $y(0) = 2$, to find $x(t)$ and $y(t)$.',
      options: [
        { id: 'a', text: '$x(t) = 4 + 2e^{-2t},\\; y(t) = 4 - 2e^{-2t}$' },
        { id: 'b', text: '$x(t) = 4 + 2e^{-4t},\\; y(t) = 4 - 2e^{-4t}$' },
        { id: 'c', text: '$x(t) = 4 - 2e^{-4t},\\; y(t) = 4 + 2e^{-4t}$' },
        { id: 'd', text: '$x(t) = 2 + 4e^{-4t},\\; y(t) = 2 - 4e^{-4t}$' },
      ],
      correctAnswer: 'b',
      explanation:
        'Transforming: $(s + 2)\\bar{x} - 2\\bar{y} = 6$ and $-2\\bar{x} + (s + 2)\\bar{y} = 2$. Adding gives $s(\\bar{x} + \\bar{y}) = 8 \\implies \\bar{x} + \\bar{y} = \\dfrac{8}{s}$. Subtracting gives $(s + 4)(\\bar{x} - \\bar{y}) = 4 \\implies \\bar{x} - \\bar{y} = \\dfrac{4}{s + 4}$. Therefore $\\bar{x} = \\dfrac{4}{s} + \\dfrac{2}{s + 4} \\implies x(t) = 4 + 2e^{-4t}$ and $y(t) = 4 - 2e^{-4t}$.',
    },
  ],
};
