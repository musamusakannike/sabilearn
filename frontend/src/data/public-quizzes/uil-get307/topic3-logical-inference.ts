import { PublicQuizTopic } from '@/types/public-quiz';

export const topic3LogicalInference: PublicQuizTopic = {
  id: 'logical-inference',
  title: 'Logical Equivalences, Laws & Inference',
  shortTitle: 'Logic & Inference',
  description:
    'Fundamental laws of propositional logic, algebraic simplification proofs, rules of inference, semantic truth-table validity, and syntactic forward/backward chaining.',
  icon: 'ShieldCheck',
  accent: 'emerald',
  questions: [
    {
      id: 'g307-t3-q1',
      topicId: 'logical-inference',
      difficulty: 'conceptual',
      question:
        'Which equivalence correctly states **De Morgan’s Laws** in propositional logic?',
      options: [
        { id: 'a', text: '$\\neg(p \\land q) \\equiv \\neg p \\lor \\neg q$ and $\\neg(p \\lor q) \\equiv \\neg p \\land \\neg q$' },
        { id: 'b', text: '$\\neg(p \\land q) \\equiv \\neg p \\land \\neg q$ and $\\neg(p \\lor q) \\equiv \\neg p \\lor \\neg q$' },
        { id: 'c', text: '$\\neg(p \\to q) \\equiv \\neg p \\to \\neg q$ and $\\neg(p \\leftrightarrow q) \\equiv \\neg p \\leftrightarrow \\neg q$' },
        { id: 'd', text: '$\\neg(p \\land q) \\equiv p \\lor \\neg q$ and $\\neg(p \\lor q) \\equiv p \\land \\neg q$' },
      ],
      correctAnswer: 'a',
      explanation:
        'De Morgan’s Laws distribute negation over $\\land$ and $\\lor$ while flipping the connective: $\\neg(p \\land q) \\equiv \\neg p \\lor \\neg q$ and $\\neg(p \\lor q) \\equiv \\neg p \\land \\neg q$.',
    },
    {
      id: 'g307-t3-q2',
      topicId: 'logical-inference',
      difficulty: 'conceptual',
      question:
        'Which pair of equivalences represents the **Identity Laws** (where $\\top$ is True and $\\bot$ is False)?',
      options: [
        { id: 'a', text: '$p \\lor \\top \\equiv \\top$ and $p \\land \\bot \\equiv \\bot$' },
        { id: 'b', text: '$p \\land \\top \\equiv p$ and $p \\lor \\bot \\equiv p$' },
        { id: 'c', text: '$p \\lor \\neg p \\equiv \\top$ and $p \\land \\neg p \\equiv \\bot$' },
        { id: 'd', text: '$p \\lor p \\equiv p$ and $p \\land p \\equiv p$' },
      ],
      correctAnswer: 'b',
      explanation:
        'The **Identity Laws** leave $p$ unchanged: $p \\land \\top \\equiv p$ and $p \\lor \\bot \\equiv p$. (Option a gives the Domination Laws; c gives Complement Laws; d gives Idempotent Laws.)',
    },
    {
      id: 'g307-t3-q3',
      topicId: 'logical-inference',
      difficulty: 'conceptual',
      question:
        'Which pair of equivalences states the **Domination Laws**?',
      options: [
        { id: 'a', text: '$p \\land \\top \\equiv p$ and $p \\lor \\bot \\equiv p$' },
        { id: 'b', text: '$p \\lor \\top \\equiv \\top$ and $p \\land \\bot \\equiv \\bot$' },
        { id: 'c', text: '$p \\lor (p \\land q) \\equiv p$ and $p \\land (p \\lor q) \\equiv p$' },
        { id: 'd', text: '$p \\lor \\neg p \\equiv \\top$ and $p \\land \\neg p \\equiv \\bot$' },
      ],
      correctAnswer: 'b',
      explanation:
        'In the **Domination Laws**, the constant dominates the expression: $p \\lor \\top \\equiv \\top$ and $p \\land \\bot \\equiv \\bot$.',
    },
    {
      id: 'g307-t3-q4',
      topicId: 'logical-inference',
      difficulty: 'conceptual',
      question:
        'What are the two **Complement Laws** and their classical names?',
      options: [
        { id: 'a', text: '$p \\lor \\neg p \\equiv \\top$ (Excluded Middle) and $p \\land \\neg p \\equiv \\bot$ (Non-contradiction)' },
        { id: 'b', text: '$p \\lor p \\equiv p$ (Idempotence) and $\\neg\\neg p \\equiv p$ (Double Negation)' },
        { id: 'c', text: '$p \\to q \\equiv \\neg p \\lor q$ (Implication) and $p \\to q \\equiv \\neg q \\to \\neg p$ (Contraposition)' },
        { id: 'd', text: '$p \\lor (p \\land q) \\equiv p$ (Absorption) and $p \\land \\top \\equiv p$ (Identity)' },
      ],
      correctAnswer: 'a',
      explanation:
        'The Complement Laws are $p \\lor \\neg p \\equiv \\top$ (Law of **Excluded Middle**) and $p \\land \\neg p \\equiv \\bot$ (Law of **Non-contradiction**).',
    },
    {
      id: 'g307-t3-q5',
      topicId: 'logical-inference',
      difficulty: 'conceptual',
      question:
        'Which pair of identities expresses the **Absorption Laws**?',
      options: [
        { id: 'a', text: '$p \\lor (p \\land q) \\equiv p$ and $p \\land (p \\lor q) \\equiv p$' },
        { id: 'b', text: '$p \\lor (q \\land r) \\equiv (p \\lor q) \\land (p \\lor r)$ and dual' },
        { id: 'c', text: '$p \\lor p \\equiv p$ and $p \\land p \\equiv p$' },
        { id: 'd', text: '$(p \\land q) \\land r \\equiv p \\land (q \\land r)$ and dual' },
      ],
      correctAnswer: 'a',
      explanation:
        'The **Absorption Laws** state that $p \\lor (p \\land q) \\equiv p$ and $p \\land (p \\lor q) \\equiv p$, absorbing the redundant $q$ term.',
    },
    {
      id: 'g307-t3-q6',
      topicId: 'logical-inference',
      difficulty: 'conceptual',
      question:
        'Which identity is known as **Implication Equivalence**?',
      options: [
        { id: 'a', text: '$p \\to q \\equiv p \\lor \\neg q$' },
        { id: 'b', text: '$p \\to q \\equiv \\neg p \\lor q$' },
        { id: 'c', text: '$p \\to q \\equiv \\neg p \\land q$' },
        { id: 'd', text: '$p \\to q \\equiv q \\to p$' },
      ],
      correctAnswer: 'b',
      explanation:
        '**Implication Equivalence** rewrites a conditional using negation and disjunction: $p \\to q \\equiv \\neg p \\lor q$.',
    },
    {
      id: 'g307-t3-q7',
      topicId: 'logical-inference',
      difficulty: 'calculation',
      question:
        'Simplify $(p \\land q) \\lor (p \\land \\neg q)$ using fundamental laws of propositional logic.',
      options: [
        { id: 'a', text: '$q$' },
        { id: 'b', text: '$p$' },
        { id: 'c', text: '$\\top$' },
        { id: 'd', text: '$p \\lor q$' },
      ],
      correctAnswer: 'b',
      explanation:
        'Factor $p \\land$ by Distributive Law: $p \\land (q \\lor \\neg q)$. Apply Complement Law: $p \\land \\top$. Apply Identity Law: **$p$**.',
    },
    {
      id: 'g307-t3-q8',
      topicId: 'logical-inference',
      difficulty: 'calculation',
      question:
        'Simplify the expression $\\neg(\\neg p \\lor q)$ using De Morgan’s Law and Double Negation.',
      options: [
        { id: 'a', text: '$p \\lor \\neg q$' },
        { id: 'b', text: '$p \\land \\neg q$' },
        { id: 'c', text: '$\\neg p \\land q$' },
        { id: 'd', text: '$p \\land q$' },
      ],
      correctAnswer: 'b',
      explanation:
        'Applying De Morgan’s Law: $\\neg(\\neg p \\lor q) \\equiv \\neg(\\neg p) \\land \\neg q$. Applying Double Negation: **$p \\land \\neg q$**.',
    },
    {
      id: 'g307-t3-q9',
      topicId: 'logical-inference',
      difficulty: 'calculation',
      question:
        'Simplify $\\neg(p \\land \\neg q)$ and rewrite the result as a single implication.',
      options: [
        { id: 'a', text: '$q \\to p$' },
        { id: 'b', text: '$p \\to q$' },
        { id: 'c', text: '$\\neg p \\to q$' },
        { id: 'd', text: '$p \\to \\neg q$' },
      ],
      correctAnswer: 'b',
      explanation:
        'By De Morgan’s Law: $\\neg(p \\land \\neg q) \\equiv \\neg p \\lor \\neg(\\neg q)$. By Double Negation: $\\neg p \\lor q$. By Implication Equivalence: **$p \\to q$**.',
    },
    {
      id: 'g307-t3-q10',
      topicId: 'logical-inference',
      difficulty: 'calculation',
      question:
        'What does the expression $p \\to (p \\lor q)$ simplify to using propositional logic laws?',
      options: [
        { id: 'a', text: '$p$' },
        { id: 'b', text: '$q$' },
        { id: 'c', text: '$\\top$' },
        { id: 'd', text: '$\\bot$' },
      ],
      correctAnswer: 'c',
      explanation:
        '$p \\to (p \\lor q) \\equiv \\neg p \\lor (p \\lor q) \\equiv (\\neg p \\lor p) \\lor q \\equiv \\top \\lor q \\equiv \\top$ (by Implication, Associative, Complement, and Domination Laws).',
    },
    {
      id: 'g307-t3-q11',
      topicId: 'logical-inference',
      difficulty: 'calculation',
      question:
        'Simplify $(p \\lor q) \\land \\neg p$ using Commutative, Distributive, Complement, and Identity Laws.',
      options: [
        { id: 'a', text: '$\\neg p \\land q$' },
        { id: 'b', text: '$p \\land \\neg q$' },
        { id: 'c', text: '$\\neg p \\lor q$' },
        { id: 'd', text: '$q$' },
      ],
      correctAnswer: 'a',
      explanation:
        '$(p \\lor q) \\land \\neg p \\equiv \\neg p \\land (p \\lor q) \\equiv (\\neg p \\land p) \\lor (\\neg p \\land q) \\equiv \\bot \\lor (\\neg p \\land q) \\equiv \\neg p \\land q$.',
    },
    {
      id: 'g307-t3-q12',
      topicId: 'logical-inference',
      difficulty: 'calculation',
      question:
        'What does the nested implication $p \\to (q \\to p)$ simplify to algebraically?',
      options: [
        { id: 'a', text: '$p \\land q$' },
        { id: 'b', text: '$\\neg q$' },
        { id: 'c', text: '$\\top$' },
        { id: 'd', text: '$\\bot$' },
      ],
      correctAnswer: 'c',
      explanation:
        '$p \\to (q \\to p) \\equiv p \\to (\\neg q \\lor p) \\equiv \\neg p \\lor (\\neg q \\lor p) \\equiv \\neg q \\lor (\\neg p \\lor p) \\equiv \\neg q \\lor \\top \\equiv \\top$.',
    },
    {
      id: 'g307-t3-q13',
      topicId: 'logical-inference',
      difficulty: 'calculation',
      question:
        'Which formula is algebraically equivalent to the curried implication $p \\to (q \\to r)$?',
      options: [
        { id: 'a', text: '$(p \\lor q) \\to r$' },
        { id: 'b', text: '$(p \\land q) \\to r$' },
        { id: 'c', text: '$p \\to (q \\land r)$' },
        { id: 'd', text: '$(p \\to q) \\to r$' },
      ],
      correctAnswer: 'b',
      explanation:
        '$p \\to (q \\to r) \\equiv \\neg p \\lor (\\neg q \\lor r) \\equiv (\\neg p \\lor \\neg q) \\lor r \\equiv \\neg(p \\land q) \\lor r \\equiv (p \\land q) \\to r$.',
    },
    {
      id: 'g307-t3-q14',
      topicId: 'logical-inference',
      difficulty: 'calculation',
      question:
        'In the substitution proof of Absorption $p \\land (p \\lor q) \\equiv p$, what is the **first transformation** applied to $p \\land (p \\lor q)$?',
      options: [
        { id: 'a', text: 'Rewrite $p$ as $(p \\lor \\bot)$ using the Identity Law' },
        { id: 'b', text: 'Rewrite $p$ as $(p \\land \\bot)$ using the Domination Law' },
        { id: 'c', text: 'Rewrite $(p \\lor q)$ as $(\\neg p \\to q)$ using Implication Equivalence' },
        { id: 'd', text: 'Apply De Morgan’s Law to pull negation outside $(p \\lor q)$' },
      ],
      correctAnswer: 'a',
      explanation:
        'Step 2 replaces $p$ with $(p \\lor \\bot)$ via the Identity Law, enabling the Distributive Law to factor $(p \\lor)$: $(p \\lor \\bot) \\land (p \\lor q) \\equiv p \\lor (\\bot \\land q) \\equiv p \\lor \\bot \\equiv p$.',
    },
    {
      id: 'g307-t3-q15',
      topicId: 'logical-inference',
      difficulty: 'calculation',
      question:
        'In the algebraic proof of Contraposition $p \\to q \\equiv \\neg q \\to \\neg p$, which sequence of steps correctly transforms $\\neg p \\lor q$ into $\\neg q \\to \\neg p$?',
      options: [
        { id: 'a', text: '$\\neg p \\lor q \\equiv q \\lor \\neg p \\equiv \\neg(\\neg q) \\lor \\neg p \\equiv \\neg q \\to \\neg p$' },
        { id: 'b', text: '$\\neg p \\lor q \\equiv \\neg(p \\land q) \\equiv \\neg q \\land \\neg p \\equiv \\neg q \\to \\neg p$' },
        { id: 'c', text: '$\\neg p \\lor q \\equiv p \\lor \\neg q \\equiv \\neg(\\neg p) \\lor \\neg q \\equiv \\neg q \\to \\neg p$' },
        { id: 'd', text: '$\\neg p \\lor q \\equiv \\neg(p \\lor q) \\equiv \\neg q \\lor \\neg p \\equiv \\neg q \\to \\neg p$' },
      ],
      correctAnswer: 'a',
      explanation:
        'Apply Commutative Law ($q \\lor \\neg p$), then Double Negation ($\\neg(\\neg q) \\lor \\neg p$), then Implication Equivalence in reverse ($\\neg q \\to \\neg p$).',
    },
    {
      id: 'g307-t3-q16',
      topicId: 'logical-inference',
      difficulty: 'calculation',
      question:
        'Simplify $\\neg(p \\to q)$ into a conjunction using Implication Equivalence and De Morgan’s Law.',
      options: [
        { id: 'a', text: '$\\neg p \\land q$' },
        { id: 'b', text: '$p \\land \\neg q$' },
        { id: 'c', text: '$\\neg p \\land \\neg q$' },
        { id: 'd', text: '$p \\lor \\neg q$' },
      ],
      correctAnswer: 'b',
      explanation:
        '$\\neg(p \\to q) \\equiv \\neg(\\neg p \\lor q) \\equiv \\neg(\\neg p) \\land \\neg q \\equiv p \\land \\neg q$. (Indeed, $p \\to q$ is false only when $p=1$ and $q=0$.)',
    },
    {
      id: 'g307-t3-q17',
      topicId: 'logical-inference',
      difficulty: 'calculation',
      question:
        'Simplify $(p \\lor q) \\land (p \\lor \\neg q)$ using propositional laws.',
      options: [
        { id: 'a', text: '$p$' },
        { id: 'b', text: '$q$' },
        { id: 'c', text: '$\\bot$' },
        { id: 'd', text: '$p \\land q$' },
      ],
      correctAnswer: 'a',
      explanation:
        'Factor $(p \\lor)$ via Distributive Law: $p \\lor (q \\land \\neg q) \\equiv p \\lor \\bot \\equiv p$ (Complement and Identity Laws).',
    },
    {
      id: 'g307-t3-q18',
      topicId: 'logical-inference',
      difficulty: 'conceptual',
      question:
        'Which rule of inference is formalized as $p,\\; p \\to q \\models q$?',
      options: [
        { id: 'a', text: 'Modus Tollens' },
        { id: 'b', text: 'Modus Ponens' },
        { id: 'c', text: 'Hypothetical Syllogism' },
        { id: 'd', text: 'Disjunctive Syllogism' },
      ],
      correctAnswer: 'b',
      explanation:
        '**Modus Ponens** states that if $p$ is true and $p \\to q$ is true, then $q$ must be true: $p, p \\to q \\models q$.',
    },
    {
      id: 'g307-t3-q19',
      topicId: 'logical-inference',
      difficulty: 'conceptual',
      question:
        'Which rule of inference is formalized as $\\neg q,\\; p \\to q \\models \\neg p$?',
      options: [
        { id: 'a', text: 'Modus Ponens' },
        { id: 'b', text: 'Modus Tollens' },
        { id: 'c', text: 'Disjunctive Syllogism' },
        { id: 'd', text: 'Simplification' },
      ],
      correctAnswer: 'b',
      explanation:
        '**Modus Tollens** infers $\\neg p$ from $p \\to q$ and $\\neg q$: if the consequent is false, the antecedent must also be false.',
    },
    {
      id: 'g307-t3-q20',
      topicId: 'logical-inference',
      difficulty: 'conceptual',
      question:
        'Which rule of inference is called **Hypothetical Syllogism (Chaining)**?',
      options: [
        { id: 'a', text: '$p \\to q,\\; q \\to r \\models p \\to r$' },
        { id: 'b', text: '$p \\lor q,\\; \\neg p \\models q$' },
        { id: 'c', text: '$p \\land q \\models p$' },
        { id: 'd', text: '$p,\\; q \\models p \\land q$' },
      ],
      correctAnswer: 'a',
      explanation:
        '**Hypothetical Syllogism** chains two conditionals together: from $p \\to q$ and $q \\to r$, we deduce $p \\to r$.',
    },
    {
      id: 'g307-t3-q21',
      topicId: 'logical-inference',
      difficulty: 'conceptual',
      question:
        'Which rule of inference justifies deducing $q$ from $p \\lor q$ and $\\neg p$?',
      options: [
        { id: 'a', text: 'Addition' },
        { id: 'b', text: 'Simplification' },
        { id: 'c', text: 'Disjunctive Syllogism' },
        { id: 'd', text: 'Conjunction' },
      ],
      correctAnswer: 'c',
      explanation:
        '**Disjunctive Syllogism** states $p \\lor q, \\neg p \\models q$: if at least one of $p, q$ holds and $p$ is false, then $q$ must hold.',
    },
    {
      id: 'g307-t3-q22',
      topicId: 'logical-inference',
      difficulty: 'conceptual',
      question:
        'Match the three rules **Addition**, **Simplification**, and **Conjunction** to their formal templates.',
      options: [
        { id: 'a', text: '$p \\models p \\lor q$; $\\; p \\land q \\models p$; $\\; p, q \\models p \\land q$' },
        { id: 'b', text: '$p, q \\models p \\land q$; $\\; p \\models p \\lor q$; $\\; p \\land q \\models p$' },
        { id: 'c', text: '$p \\land q \\models p$; $\\; p \\models p \\lor q$; $\\; p, q \\models p \\land q$' },
        { id: 'd', text: '$p \\models p \\land q$; $\\; p \\lor q \\models p$; $\\; p, q \\models p \\lor q$' },
      ],
      correctAnswer: 'a',
      explanation:
        'Addition: $p \\models p \\lor q$. Simplification: $p \\land q \\models p$. Conjunction: $p, q \\models p \\land q$.',
    },
    {
      id: 'g307-t3-q23',
      topicId: 'logical-inference',
      difficulty: 'conceptual',
      question:
        'In the **Semantic Method (Truth-Table)** for evaluating $p_1, p_2, \\dots, p_n \\models c$, what is a **critical row**?',
      options: [
        { id: 'a', text: 'A row where the conclusion $c$ evaluates to $1$' },
        { id: 'b', text: 'A row where every premise evaluates to $1$' },
        { id: 'c', text: 'A row where all atomic variables are set to $0$' },
        { id: 'd', text: 'A row where at least one premise evaluates to $0$' },
      ],
      correctAnswer: 'b',
      explanation:
        'In semantic validity checking, **critical rows** are the truth-table rows in which **every premise is true ($1$)**. The argument is valid iff the conclusion $c$ is also $1$ in all critical rows.',
    },
    {
      id: 'g307-t3-q24',
      topicId: 'logical-inference',
      difficulty: 'conceptual',
      question:
        'In the **Syntactic Method**, how do **Forward Chaining** and **Backward Chaining** differ?',
      options: [
        { id: 'a', text: 'Forward Chaining is goal-driven; Backward Chaining is data-driven' },
        { id: 'b', text: 'Forward is data-driven (premises); Backward is goal-driven (conclusion)' },
        { id: 'c', text: 'Forward Chaining builds truth tables; Backward Chaining uses only De Morgan’s Laws' },
        { id: 'd', text: 'Forward Chaining proves invalidity; Backward Chaining proves satisfiability' },
      ],
      correctAnswer: 'b',
      explanation:
        '**Forward Chaining** (data-driven) starts from the premises and applies inference rules forward to derive the conclusion. **Backward Chaining** (goal-driven) starts from the target conclusion, decomposes it into sub-goals, and works back to the premises.',
    },
    {
      id: 'g307-t3-q25',
      topicId: 'logical-inference',
      difficulty: 'calculation',
      question:
        'Evaluate the argument $p \\to q,\\; q \\models p$ using the semantic method. Which row serves as a **counterexample** proving it is invalid?',
      options: [
        { id: 'a', text: '$p = 0, q = 0$' },
        { id: 'b', text: '$p = 0, q = 1$' },
        { id: 'c', text: '$p = 1, q = 0$' },
        { id: 'd', text: '$p = 1, q = 1$' },
      ],
      correctAnswer: 'b',
      explanation:
        'At $p = 0, q = 1$: Premise 1 ($0 \\to 1 = 1$) and Premise 2 ($q = 1$) are both true (critical row), yet Conclusion $p = 0$ is false. This counterexample proves $p \\to q, q \\models p$ is **invalid**.',
    },
    {
      id: 'g307-t3-q26',
      topicId: 'logical-inference',
      difficulty: 'calculation',
      question:
        'In the semantic evaluation of Modus Ponens $q \\to r,\\; q \\models r$, which row(s) of $(q, r)$ are **critical rows**?',
      options: [
        { id: 'a', text: 'Only $(q=1, r=1)$' },
        { id: 'b', text: '$(q=0, r=1)$ and $(q=1, r=1)$' },
        { id: 'c', text: '$(q=1, r=0)$ and $(q=1, r=1)$' },
        { id: 'd', text: 'Only $(q=0, r=0)$' },
      ],
      correctAnswer: 'a',
      explanation:
        'Premise 2 requires $q = 1$. With $q = 1$, Premise 1 ($1 \\to r$) is true only when $r = 1$. Thus **only $(1, 1)$** is a critical row, and in it $r = 1$, proving validity.',
    },
    {
      id: 'g307-t3-q27',
      topicId: 'logical-inference',
      difficulty: 'calculation',
      question:
        'To prove $r$ syntactically from premises (1) $p \\to q$, (2) $q \\to r$, and (3) $p$, which two rules are applied in sequence?',
      options: [
        { id: 'a', text: 'Hypothetical Syllogism on (1, 2) to get $p \\to r$, then Modus Ponens with (3)' },
        { id: 'b', text: 'Modus Tollens on (1, 2) to get $\\neg p$, then Addition with (3)' },
        { id: 'c', text: 'Disjunctive Syllogism on (1, 3) to get $q$, then Simplification on (2)' },
        { id: 'd', text: 'Conjunction on (1, 2), then De Morgan’s Law with (3)' },
      ],
      correctAnswer: 'a',
      explanation:
        'Line 4: $p \\to r$ [Hypothetical Syllogism, Lines 1, 2]. Line 5: $r$ [Modus Ponens, Lines 4, 3]. (Equivalently, two applications of Modus Ponens also yield $r$.)',
    },
    {
      id: 'g307-t3-q28',
      topicId: 'logical-inference',
      difficulty: 'calculation',
      question:
        'Given premises (1) $p$, (2) $r \\to q$, and (3) $r$, which rules derive the conclusion $p \\land q$?',
      options: [
        { id: 'a', text: 'Modus Ponens on (2, 3) to obtain $q$, then Conjunction on (1, 4)' },
        { id: 'b', text: 'Modus Tollens on (2, 3) to obtain $q$, then Addition on (1, 4)' },
        { id: 'c', text: 'Simplification on (2, 3) to obtain $q$, then Conjunction on (1, 4)' },
        { id: 'd', text: 'Hypothetical Syllogism on (1, 2), then Disjunctive Syllogism on (3)' },
      ],
      correctAnswer: 'a',
      explanation:
        'Line 4: $q$ [Modus Ponens, Lines 2, 3]. Line 5: $p \\land q$ [Conjunction, Lines 1, 4].',
    },
    {
      id: 'g307-t3-q29',
      topicId: 'logical-inference',
      difficulty: 'calculation',
      question:
        'In the syntactic proof of $p \\to (q \\land r),\\; \\neg q \\models \\neg p$, line 2 is $\\neg q$. Which two steps immediately produce $\\neg(q \\land r)$ before applying Modus Tollens?',
      options: [
        { id: 'a', text: 'Addition to get $\\neg q \\lor \\neg r$, then reverse De Morgan’s Law' },
        { id: 'b', text: 'Simplification to get $\\neg q \\land \\neg r$, then Distributive Law' },
        { id: 'c', text: 'Conjunction with $r$, then Implication Equivalence' },
        { id: 'd', text: 'Double Negation to get $q$, then Absorption Law' },
      ],
      correctAnswer: 'a',
      explanation:
        'Line 3: $\\neg q \\lor \\neg r$ [Addition, Line 2]. Line 4: $\\neg(q \\land r)$ [De Morgan’s Law in reverse, Line 3]. Line 5: $\\neg p$ [Modus Tollens, Lines 1, 4].',
    },
    {
      id: 'g307-t3-q30',
      topicId: 'logical-inference',
      difficulty: 'calculation',
      question:
        'Given premises $p \\lor q$, $q \\to r$, and $\\neg p$, what valid conclusion follows by applying Disjunctive Syllogism and Modus Ponens?',
      options: [
        { id: 'a', text: '$\\neg r$' },
        { id: 'b', text: '$r$' },
        { id: 'c', text: '$p \\land r$' },
        { id: 'd', text: '$\\neg q$' },
      ],
      correctAnswer: 'b',
      explanation:
        'From $p \\lor q$ and $\\neg p$, Disjunctive Syllogism gives $q$. From $q$ and $q \\to r$, Modus Ponens gives **$r$**.',
    },
    {
      id: 'g307-t3-q31',
      topicId: 'logical-inference',
      difficulty: 'calculation',
      question:
        'Given premises $p \\to q$, $q \\to r$, and $\\neg r$, what valid conclusion follows syntactically?',
      options: [
        { id: 'a', text: '$p$' },
        { id: 'b', text: '$\\neg p$' },
        { id: 'c', text: '$q$' },
        { id: 'd', text: '$r \\to p$' },
      ],
      correctAnswer: 'b',
      explanation:
        'Hypothetical Syllogism on $p \\to q$ and $q \\to r$ yields $p \\to r$. Applying Modus Tollens with $\\neg r$ yields **$\\neg p$**.',
    },
    {
      id: 'g307-t3-q32',
      topicId: 'logical-inference',
      difficulty: 'calculation',
      question:
        'Evaluate the argument $p \\to q,\\; \\neg p \\models \\neg q$. Is it valid or invalid, and why?',
      options: [
        { id: 'a', text: 'Valid, by Modus Tollens' },
        { id: 'b', text: 'Invalid; counterexample at $p = 0, q = 1$' },
        { id: 'c', text: 'Valid, by Implication Equivalence' },
        { id: 'd', text: 'Invalid; counterexample at $p = 1, q = 0$' },
      ],
      correctAnswer: 'b',
      explanation:
        'At $p = 0, q = 1$: Premise 1 ($0 \\to 1 = 1$) and Premise 2 ($\\neg 0 = 1$) are both true, yet Conclusion $\\neg q = 0$ is false. Hence **invalid** (fallacy of denying the antecedent).',
    },
    {
      id: 'g307-t3-q33',
      topicId: 'logical-inference',
      difficulty: 'calculation',
      question:
        'Given premises $(p \\land q) \\to r$, $p$, and $q$, which two inference rules prove $r$?',
      options: [
        { id: 'a', text: 'Conjunction on $p, q$ to get $p \\land q$, then Modus Ponens' },
        { id: 'b', text: 'Simplification on $p, q$, then Modus Tollens' },
        { id: 'c', text: 'Addition on $p$, then Disjunctive Syllogism' },
        { id: 'd', text: 'Hypothetical Syllogism on $p, q$, then Addition' },
      ],
      correctAnswer: 'a',
      explanation:
        'Conjunction combines $p$ and $q$ into $p \\land q$. Modus Ponens with $(p \\land q) \\to r$ then derives **$r$**.',
    },
    {
      id: 'g307-t3-q34',
      topicId: 'logical-inference',
      difficulty: 'calculation',
      question:
        'Given premises $p \\land q$ and $p \\to r$, which two inference rules derive $r$?',
      options: [
        { id: 'a', text: 'Addition on $p \\land q$, then Modus Tollens' },
        { id: 'b', text: 'Simplification on $p \\land q$ to get $p$, then Modus Ponens' },
        { id: 'c', text: 'Conjunction on $p \\land q$ and $p \\to r$, then Absorption' },
        { id: 'd', text: 'Disjunctive Syllogism on $p \\land q$, then Hypothetical Syllogism' },
      ],
      correctAnswer: 'b',
      explanation:
        'Simplification extracts $p$ from $p \\land q$. Modus Ponens with $p \\to r$ then derives **$r$**.',
    },
    {
      id: 'g307-t3-q35',
      topicId: 'logical-inference',
      difficulty: 'calculation',
      question:
        'Which logical identity justifies rewriting $(p \\lor q) \\lor r$ as $p \\lor (q \\lor r)$?',
      options: [
        { id: 'a', text: 'Commutative Law' },
        { id: 'b', text: 'Associative Law' },
        { id: 'c', text: 'Distributive Law' },
        { id: 'd', text: 'Idempotent Law' },
      ],
      correctAnswer: 'b',
      explanation:
        'The **Associative Law** allows regrouping consecutive identical connectives ($\\lor$ or $\\land$) without changing truth values.',
    },
    {
      id: 'g307-t3-q36',
      topicId: 'logical-inference',
      difficulty: 'calculation',
      question:
        'Which single constant or variable does $(p \\land \\neg p) \\lor (q \\land \\top)$ simplify to?',
      options: [
        { id: 'a', text: '$p$' },
        { id: 'b', text: '$q$' },
        { id: 'c', text: '$\\top$' },
        { id: 'd', text: '$\\bot$' },
      ],
      correctAnswer: 'b',
      explanation:
        'By Complement Law, $p \\land \\neg p \\equiv \\bot$. By Identity Law, $q \\land \\top \\equiv q$. Thus $\\bot \\lor q \\equiv q$ (Identity Law).',
    },
  ],
};
