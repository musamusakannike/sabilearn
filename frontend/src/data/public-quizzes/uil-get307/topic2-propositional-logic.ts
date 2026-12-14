import { PublicQuizTopic } from '@/types/public-quiz';

export const topic2PropositionalLogic: PublicQuizTopic = {
  id: 'propositional-logic',
  title: 'Propositional Logic, Syntax & Semantics',
  shortTitle: 'Prop. Logic',
  description:
    'Atomic and compound propositions, logical connectives, converse/inverse/contrapositive, WFF formation rules, operator precedence, truth tables, and semantic classifications.',
  icon: 'Scale',
  accent: 'violet',
  questions: [
    {
      id: 'g307-t2-q1',
      topicId: 'propositional-logic',
      difficulty: 'conceptual',
      question:
        'In propositional logic, what defines a valid **proposition** (statement)?',
      options: [
        { id: 'a', text: 'Any imperative command that triggers an agent action' },
        { id: 'b', text: 'A declarative sentence that is either true or false, not both' },
        { id: 'c', text: 'Any interrogative question with multiple possible answers' },
        { id: 'd', text: 'A sentence whose truth value varies continuously in $[0, 1]$' },
      ],
      correctAnswer: 'b',
      explanation:
        'A proposition is a **declarative sentence** that is either true ($1$) or false ($0$), but not both, giving a binary valuation space $v(p) \\in \\{0, 1\\}$.',
    },
    {
      id: 'g307-t2-q2',
      topicId: 'propositional-logic',
      difficulty: 'conceptual',
      question:
        'Which of the following sentences is **NOT** a proposition?',
      options: [
        { id: 'a', text: 'The temperature is $25^\\circ\\text{C}$.' },
        { id: 'b', text: 'If the day is bright, the alarm sounds.' },
        { id: 'c', text: 'Go and arrange the books.' },
        { id: 'd', text: 'The sky is cloudy and it is hot.' },
      ],
      correctAnswer: 'c',
      explanation:
        '"Go and arrange the books" is an imperative **command**; it cannot be assigned a truth value (true or false), so it is not a proposition.',
    },
    {
      id: 'g307-t2-q3',
      topicId: 'propositional-logic',
      difficulty: 'conceptual',
      question:
        'How does an **atomic proposition** differ from a **compound proposition**?',
      options: [
        { id: 'a', text: 'Atomic propositions are always true; compound ones are contingent' },
        { id: 'b', text: 'Atomic propositions cannot be broken down into smaller statements' },
        { id: 'c', text: 'Compound propositions exclude negation and implication connectives' },
        { id: 'd', text: 'Atomic propositions must contain at least one binary connective' },
      ],
      correctAnswer: 'b',
      explanation:
        'Atomic propositions (e.g., $p, q, r$) cannot be logically decomposed into smaller statements, whereas compound propositions combine statements using logical connectives ($\\neg, \\land, \\lor, \\to, \\leftrightarrow$).',
    },
    {
      id: 'g307-t2-q4',
      topicId: 'propositional-logic',
      difficulty: 'conceptual',
      question:
        'In propositional logic, the disjunction $p \\lor q$ represents **inclusive OR**. When does $p \\lor q$ evaluate to $0$ (false)?',
      options: [
        { id: 'a', text: 'When both $p$ and $q$ are true ($1$)' },
        { id: 'b', text: 'When both $p$ and $q$ are false ($0$)' },
        { id: 'c', text: 'When $p$ is true ($1$) and $q$ is false ($0$)' },
        { id: 'd', text: 'When $p$ and $q$ have opposite truth values' },
      ],
      correctAnswer: 'b',
      explanation:
        'Inclusive OR ($p \\lor q$) is true if at least one operand is true (including when both are true); it is false **only** when both $p = 0$ and $q = 0$.',
    },
    {
      id: 'g307-t2-q5',
      topicId: 'propositional-logic',
      difficulty: 'conceptual',
      question:
        'Under what exact condition is the material implication $p \\to q$ logically **false** ($0$)?',
      options: [
        { id: 'a', text: 'When antecedent $p$ is false ($0$) and consequent $q$ is true ($1$)' },
        { id: 'b', text: 'When antecedent $p$ is true ($1$) and consequent $q$ is false ($0$)' },
        { id: 'c', text: 'When both antecedent $p$ and consequent $q$ are false ($0$)' },
        { id: 'd', text: 'When both antecedent $p$ and consequent $q$ are true ($1$)' },
      ],
      correctAnswer: 'b',
      explanation:
        'Material implication $p \\to q$ is false **ONLY** when the antecedent $p$ is true ($1$) and the consequent $q$ is false ($0$). In all other three cases, $p \\to q$ evaluates to true ($1$).',
    },
    {
      id: 'g307-t2-q6',
      topicId: 'propositional-logic',
      difficulty: 'calculation',
      question:
        'Let $p$ be "It rains" and $q$ be "The match is cancelled." If it does **not** rain ($v(p)=0$) yet the match is cancelled ($v(q)=1$), what is the truth value of $p \\to q$?',
      options: [
        { id: 'a', text: '$0$ (false), because the premise was not satisfied' },
        { id: 'b', text: '$1$ (true), because a false antecedent makes $p \\to q$ true' },
        { id: 'c', text: 'Undefined, because cancellation was caused by lighting failure' },
        { id: 'd', text: '$0$ (false), because $p$ and $q$ have different truth values' },
      ],
      correctAnswer: 'b',
      explanation:
        'Since $v(p)=0$ and $v(q)=1$, the implication $0 \\to 1$ evaluates to **$1$ (true)**—the promise was never broken when it did not rain.',
    },
    {
      id: 'g307-t2-q7',
      topicId: 'propositional-logic',
      difficulty: 'conceptual',
      question:
        'For the conditional statement $p \\to q$, which triple correctly lists its **converse**, **inverse**, and **contrapositive** in that order?',
      options: [
        { id: 'a', text: '$q \\to p$, $\\neg p \\to \\neg q$, $\\neg q \\to \\neg p$' },
        { id: 'b', text: '$\\neg p \\to \\neg q$, $q \\to p$, $\\neg q \\to \\neg p$' },
        { id: 'c', text: '$\\neg q \\to \\neg p$, $\\neg p \\to \\neg q$, $q \\to p$' },
        { id: 'd', text: '$q \\to p$, $\\neg q \\to \\neg p$, $\\neg p \\to \\neg q$' },
      ],
      correctAnswer: 'a',
      explanation:
        'For $p \\to q$: **Converse** is $q \\to p$, **Inverse** is $\\neg p \\to \\neg q$, and **Contrapositive** is $\\neg q \\to \\neg p$.',
    },
    {
      id: 'g307-t2-q8',
      topicId: 'propositional-logic',
      difficulty: 'conceptual',
      question:
        'Given "If a shape is a square ($s$), it is a rectangle ($r$)," which statement is its **contrapositive** and logically equivalent to $s \\to r$?',
      options: [
        { id: 'a', text: 'If a shape is a rectangle, it is a square ($r \\to s$).' },
        { id: 'b', text: 'If a shape is not a square, it is not a rectangle ($\\neg s \\to \\neg r$).' },
        { id: 'c', text: 'If a shape is not a rectangle, it is not a square ($\\neg r \\to \\neg s$).' },
        { id: 'd', text: 'A shape is a square if and only if it is a rectangle ($s \\leftrightarrow r$).' },
      ],
      correctAnswer: 'c',
      explanation:
        'The contrapositive of $s \\to r$ is $\\neg r \\to \\neg s$: "If a shape is not a rectangle, it is not a square." An implication is logically equivalent **only** to its contrapositive.',
    },
    {
      id: 'g307-t2-q9',
      topicId: 'propositional-logic',
      difficulty: 'conceptual',
      question:
        'When does the **biconditional** $p \\leftrightarrow q$ evaluate to $1$ (true)?',
      options: [
        { id: 'a', text: 'Whenever at least one of $p$ or $q$ is true' },
        { id: 'b', text: 'Whenever $p$ and $q$ share the exact same truth value' },
        { id: 'c', text: 'Whenever $p$ and $q$ have opposite truth values' },
        { id: 'd', text: 'Whenever $p$ is false regardless of the value of $q$' },
      ],
      correctAnswer: 'b',
      explanation:
        '$p \\leftrightarrow q$ ("$p$ if and only if $q$") asserts $(p \\to q) \\land (q \\to p)$ and is true precisely when $v(p) = v(q)$ (both $1$ or both $0$).',
    },
    {
      id: 'g307-t2-q10',
      topicId: 'propositional-logic',
      difficulty: 'conceptual',
      question:
        'Which of the following expressions is **NOT** a Well-Formed Formula (WFF) under propositional logic syntax rules?',
      options: [
        { id: 'a', text: '$\\neg(\\neg p \\lor q)$' },
        { id: 'b', text: '$(p \\to q) \\leftrightarrow (\\neg p \\lor q)$' },
        { id: 'c', text: '$p \\land \\lor q$' },
        { id: 'd', text: '$((p \\land q) \\to r)$' },
      ],
      correctAnswer: 'c',
      explanation:
        '$p \\land \\lor q$ places two binary connectives ($\\land$ and $\\lor$) consecutively without a propositional variable or WFF between them, violating the recursive WFF formation rules.',
    },
    {
      id: 'g307-t2-q11',
      topicId: 'propositional-logic',
      difficulty: 'conceptual',
      question:
        'What is the correct **order of operator precedence** from highest to lowest binding strength in propositional logic?',
      options: [
        { id: 'a', text: '$\\neg$, then $\\land / \\lor$, then $\\to$, then $\\leftrightarrow$' },
        { id: 'b', text: '$\\leftrightarrow$, then $\\to$, then $\\land / \\lor$, then $\\neg$' },
        { id: 'c', text: '$\\land / \\lor$, then $\\neg$, then $\\to$, then $\\leftrightarrow$' },
        { id: 'd', text: '$\\neg$, then $\\to$, then $\\land / \\lor$, then $\\leftrightarrow$' },
      ],
      correctAnswer: 'a',
      explanation:
        'Precedence from highest to lowest is: (1) Negation $\\neg$, (2) Conjunction $\\land$ and Disjunction $\\lor$, (3) Conditional $\\to$, (4) Biconditional $\\leftrightarrow$.',
    },
    {
      id: 'g307-t2-q12',
      topicId: 'propositional-logic',
      difficulty: 'conceptual',
      question:
        'Using standard operator precedence, how is the unparenthesized formula $\\neg p \\lor q \\to r$ grouped?',
      options: [
        { id: 'a', text: '$\\neg (p \\lor (q \\to r))$' },
        { id: 'b', text: '$((\\neg p) \\lor q) \\to r$' },
        { id: 'c', text: '$(\\neg p) \\lor (q \\to r)$' },
        { id: 'd', text: '$\\neg ((p \\lor q) \\to r)$' },
      ],
      correctAnswer: 'b',
      explanation:
        'Negation binds tightest to $p$, then $\\lor$ binds $(\\neg p)$ with $q$, and finally $\\to$ binds least tightly: $((\\neg p) \\lor q) \\to r$.',
    },
    {
      id: 'g307-t2-q13',
      topicId: 'propositional-logic',
      difficulty: 'conceptual',
      question:
        'Because implication ($\\to$) is **right-associative**, how is $p \\to q \\to r$ parenthesized?',
      options: [
        { id: 'a', text: '$(p \\to q) \\to r$' },
        { id: 'b', text: '$p \\to (q \\to r)$' },
        { id: 'c', text: '$(p \\land q) \\to r$' },
        { id: 'd', text: '$(p \\to r) \\land (q \\to r)$' },
      ],
      correctAnswer: 'b',
      explanation:
        'Standard practice dictates **right-associativity** for chained implications: $p \\to q \\to r$ is evaluated as $p \\to (q \\to r)$.',
    },
    {
      id: 'g307-t2-q14',
      topicId: 'propositional-logic',
      difficulty: 'calculation',
      question:
        'How many distinct interpretations (rows in a truth table) exist for a propositional formula containing $n = 5$ distinct variables?',
      options: [
        { id: 'a', text: '$10$' },
        { id: 'b', text: '$25$' },
        { id: 'c', text: '$32$' },
        { id: 'd', text: '$64$' },
      ],
      correctAnswer: 'c',
      explanation:
        'For $n$ distinct propositional variables, there are $2^n$ possible binary interpretations: $2^5 = 32$.',
    },
    {
      id: 'g307-t2-q15',
      topicId: 'propositional-logic',
      difficulty: 'calculation',
      question:
        'Given $v(p) = 1$ and $v(q) = 0$, what is the truth value of $\\neg p \\lor q$?',
      options: [
        { id: 'a', text: '$0$' },
        { id: 'b', text: '$1$' },
        { id: 'c', text: '$0.5$' },
        { id: 'd', text: 'Indeterminate' },
      ],
      correctAnswer: 'a',
      explanation:
        'Evaluate negation first: $v(\\neg p) = \\neg 1 = 0$. Then evaluate disjunction: $0 \\lor 0 = 0$.',
    },
    {
      id: 'g307-t2-q16',
      topicId: 'propositional-logic',
      difficulty: 'calculation',
      question:
        'Given $v(p) = 0$ and $v(q) = 1$, what is the truth value of $\\neg p \\lor q$?',
      options: [
        { id: 'a', text: '$0$' },
        { id: 'b', text: '$1$' },
        { id: 'c', text: '$-1$' },
        { id: 'd', text: 'Indeterminate' },
      ],
      correctAnswer: 'b',
      explanation:
        'First $v(\\neg p) = \\neg 0 = 1$. Then $1 \\lor 1 = 1$.',
    },
    {
      id: 'g307-t2-q17',
      topicId: 'propositional-logic',
      difficulty: 'calculation',
      question:
        'Evaluate $(p \\lor q) \\to \\neg p$ across the four truth assignments $(p,q) \\in \\{(0,0), (0,1), (1,0), (1,1)\\}$ in order.',
      options: [
        { id: 'a', text: '$1, 1, 0, 0$' },
        { id: 'b', text: '$1, 0, 1, 0$' },
        { id: 'c', text: '$0, 1, 0, 1$' },
        { id: 'd', text: '$1, 1, 1, 0$' },
      ],
      correctAnswer: 'a',
      explanation:
        'For $(0,0)$: $0 \\to 1 = 1$. For $(0,1)$: $1 \\to 1 = 1$. For $(1,0)$: $1 \\to 0 = 0$. For $(1,1)$: $1 \\to 0 = 0$. Output column: $1, 1, 0, 0$.',
    },
    {
      id: 'g307-t2-q18',
      topicId: 'propositional-logic',
      difficulty: 'calculation',
      question:
        'Given $v(p)=1, v(q)=0, v(r)=1$, what is the truth value of $(p \\land \\neg q) \\to \\neg r$?',
      options: [
        { id: 'a', text: '$0$' },
        { id: 'b', text: '$1$' },
        { id: 'c', text: 'Satisfiable only' },
        { id: 'd', text: 'Invalid syntax' },
      ],
      correctAnswer: 'a',
      explanation:
        '$\\neg q = 1$, so $p \\land \\neg q = 1 \\land 1 = 1$. Meanwhile $\\neg r = 0$. Thus $1 \\to 0 = 0$.',
    },
    {
      id: 'g307-t2-q19',
      topicId: 'propositional-logic',
      difficulty: 'calculation',
      question:
        'Given $v(p)=0, v(q)=1, v(r)=0$, evaluate $(p \\to q) \\leftrightarrow (q \\to r)$.',
      options: [
        { id: 'a', text: '$0$' },
        { id: 'b', text: '$1$' },
        { id: 'c', text: '$0$ for $\\to$, $1$ for $\\leftrightarrow$' },
        { id: 'd', text: 'Cannot be evaluated without parentheses' },
      ],
      correctAnswer: 'a',
      explanation:
        'Left side: $p \\to q = 0 \\to 1 = 1$. Right side: $q \\to r = 1 \\to 0 = 0$. Biconditional: $1 \\leftrightarrow 0 = 0$.',
    },
    {
      id: 'g307-t2-q20',
      topicId: 'propositional-logic',
      difficulty: 'calculation',
      question:
        'Under $v(p)=0, v(q)=0, v(r)=0$, what is the truth value of $(p \\land q) \\lor \\neg r$, and what does this prove semantically?',
      options: [
        { id: 'a', text: '$0$; proves the formula is a contradiction' },
        { id: 'b', text: '$1$; proves the formula is satisfiable' },
        { id: 'c', text: '$1$; proves the formula is a tautology' },
        { id: 'd', text: '$0$; proves the formula is a contingency' },
      ],
      correctAnswer: 'b',
      explanation:
        '$p \\land q = 0 \\land 0 = 0$ and $\\neg r = 1$, so $0 \\lor 1 = 1$. Finding at least one interpretation that evaluates to $1$ proves the formula is **satisfiable** (though not necessarily a tautology).',
    },
    {
      id: 'g307-t2-q21',
      topicId: 'propositional-logic',
      difficulty: 'conceptual',
      question:
        'What is a **tautology** (valid formula) in propositional logic?',
      options: [
        { id: 'a', text: 'A formula that evaluates to $1$ for at least one interpretation' },
        { id: 'b', text: 'A formula that evaluates to $1$ for every possible interpretation' },
        { id: 'c', text: 'A formula that evaluates to $0$ for every possible interpretation' },
        { id: 'd', text: 'A formula that evaluates to $1$ on half of its truth-table rows' },
      ],
      correctAnswer: 'b',
      explanation:
        'A **tautology** (valid formula) has $1$ (true) in **every** row of its truth table.',
    },
    {
      id: 'g307-t2-q22',
      topicId: 'propositional-logic',
      difficulty: 'conceptual',
      question:
        'What is a **contradiction** (unsatisfiable formula)?',
      options: [
        { id: 'a', text: 'A formula that is false ($0$) for every possible interpretation' },
        { id: 'b', text: 'A formula that is false ($0$) for at least one interpretation' },
        { id: 'c', text: 'A formula containing at least one negation connective $\\neg$' },
        { id: 'd', text: 'A formula whose converse has a different truth table' },
      ],
      correctAnswer: 'a',
      explanation:
        'An unsatisfiable formula (**contradiction**) evaluates to $0$ (false) under **every** possible truth assignment—no row evaluates to $1$.',
    },
    {
      id: 'g307-t2-q23',
      topicId: 'propositional-logic',
      difficulty: 'conceptual',
      question:
        'How is a **contingency** defined semantically?',
      options: [
        { id: 'a', text: 'Neither satisfiable nor valid across any interpretation' },
        { id: 'b', text: 'Satisfiable (true in some rows) but not valid (false in others)' },
        { id: 'c', text: 'Valid across all rows except when all variables equal $0$' },
        { id: 'd', text: 'Logically equivalent to a tautology under variable renaming' },
      ],
      correctAnswer: 'b',
      explanation:
        'A **contingency** is true under some interpretations and false under others—it is satisfiable, yet not a tautology (not valid).',
    },
    {
      id: 'g307-t2-q24',
      topicId: 'propositional-logic',
      difficulty: 'calculation',
      question:
        'Classify the two formulas $F_1 = p \\lor \\neg p$ and $F_2 = p \\land \\neg p$.',
      options: [
        { id: 'a', text: '$F_1$ is a contingency; $F_2$ is a tautology' },
        { id: 'b', text: '$F_1$ is a tautology; $F_2$ is a contradiction' },
        { id: 'c', text: '$F_1$ is a contradiction; $F_2$ is a tautology' },
        { id: 'd', text: '$F_1$ is a tautology; $F_2$ is a contingency' },
      ],
      correctAnswer: 'b',
      explanation:
        'For $p=0$ and $p=1$, $p \\lor \\neg p$ yields $1, 1$ (**tautology**), while $p \\land \\neg p$ yields $0, 0$ (**contradiction**).',
    },
    {
      id: 'g307-t2-q25',
      topicId: 'propositional-logic',
      difficulty: 'calculation',
      question:
        'Classify the formula $(p \\land q) \\to p$ semantically.',
      options: [
        { id: 'a', text: 'Tautology (valid)' },
        { id: 'b', text: 'Contradiction (unsatisfiable)' },
        { id: 'c', text: 'Contingency' },
        { id: 'd', text: 'Not a well-formed formula' },
      ],
      correctAnswer: 'a',
      explanation:
        'Whenever $p \\land q = 1$, $p$ must also be $1$, so $1 \\to 0$ never occurs. All 4 truth-table rows evaluate to $1$, making $(p \\land q) \\to p$ a **tautology**.',
    },
    {
      id: 'g307-t2-q26',
      topicId: 'propositional-logic',
      difficulty: 'calculation',
      question:
        'Classify the formula $(p \\to q) \\land (p \\land \\neg q)$ semantically.',
      options: [
        { id: 'a', text: 'Tautology' },
        { id: 'b', text: 'Contingency' },
        { id: 'c', text: 'Contradiction' },
        { id: 'd', text: 'Satisfiable and valid' },
      ],
      correctAnswer: 'c',
      explanation:
        'When $p \\land \\neg q = 1$ (i.e., $p=1, q=0$), $p \\to q = 0$. For all other rows, $p \\land \\neg q = 0$. Hence the conjunction is $0$ in every row: a **contradiction**.',
    },
    {
      id: 'g307-t2-q27',
      topicId: 'propositional-logic',
      difficulty: 'calculation',
      question:
        'For how many of the $8$ truth assignments of $(p, q, r)$ is the formula $(p \\land q) \\lor r$ **false** ($0$)?',
      options: [
        { id: 'a', text: '$1$ row' },
        { id: 'b', text: '$2$ rows' },
        { id: 'c', text: '$3$ rows' },
        { id: 'd', text: '$4$ rows' },
      ],
      correctAnswer: 'c',
      explanation:
        '$(p \\land q) \\lor r = 0$ requires $r = 0$ AND $p \\land q = 0$. With $r = 0$, $(p,q)$ can be $(0,0), (0,1), (1,0)$—exactly **$3$ rows**.',
    },
    {
      id: 'g307-t2-q28',
      topicId: 'propositional-logic',
      difficulty: 'calculation',
      question:
        'For how many of the $4$ truth assignments of $(p, q)$ does $p \\to (q \\to p)$ evaluate to $1$?',
      options: [
        { id: 'a', text: '$1$ row' },
        { id: 'b', text: '$2$ rows' },
        { id: 'c', text: '$3$ rows' },
        { id: 'd', text: '$4$ rows' },
      ],
      correctAnswer: 'd',
      explanation:
        'If $p=0$, $0 \\to (q \\to 0) = 1$. If $p=1$, $q \\to 1 = 1$, so $1 \\to 1 = 1$. It evaluates to $1$ in all **$4$ rows** (it is a tautology).',
    },
    {
      id: 'g307-t2-q29',
      topicId: 'propositional-logic',
      difficulty: 'conceptual',
      question:
        'When are two propositional formulas $A$ and $B$ said to be **logically equivalent** ($A \\equiv B$)?',
      options: [
        { id: 'a', text: 'When both are satisfiable for at least one shared row' },
        { id: 'b', text: 'When they yield identical truth values under all interpretations' },
        { id: 'c', text: 'When they contain the same count of logical connectives' },
        { id: 'd', text: 'When both formulas evaluate to $1$ when all variables are $1$' },
      ],
      correctAnswer: 'b',
      explanation:
        'Two formulas are logically equivalent ($A \\equiv B$) if and only if they have the exact same truth value under **every** identical interpretation.',
    },
    {
      id: 'g307-t2-q30',
      topicId: 'propositional-logic',
      difficulty: 'calculation',
      question:
        'Compare the truth tables of $A = (p \\to q) \\to r$ and $B = p \\to (q \\to r)$ at $v(p)=0, v(q)=0, v(r)=0$. What are $v(A)$ and $v(B)$?',
      options: [
        { id: 'a', text: '$v(A) = 0$ and $v(B) = 1$' },
        { id: 'b', text: '$v(A) = 1$ and $v(B) = 0$' },
        { id: 'c', text: '$v(A) = 1$ and $v(B) = 1$' },
        { id: 'd', text: '$v(A) = 0$ and $v(B) = 0$' },
      ],
      correctAnswer: 'a',
      explanation:
        'At $(0,0,0)$: $A = (0 \\to 0) \\to 0 = 1 \\to 0 = 0$, whereas $B = 0 \\to (0 \\to 0) = 0 \\to 1 = 1$. This proves implication is **not associative**!',
    },
    {
      id: 'g307-t2-q31',
      topicId: 'propositional-logic',
      difficulty: 'calculation',
      question:
        'Let $p$ = "The sensor triggers" and $q$ = "The valve closes." Which symbolic formula represents "If the sensor does not trigger, then the valve does not close"?',
      options: [
        { id: 'a', text: '$\\neg q \\to \\neg p$' },
        { id: 'b', text: '$\\neg p \\to \\neg q$' },
        { id: 'c', text: '$\\neg (p \\to q)$' },
        { id: 'd', text: '$p \\to \\neg q$' },
      ],
      correctAnswer: 'b',
      explanation:
        'Antecedent is "sensor does not trigger" ($\\neg p$) and consequent is "valve does not close" ($\\neg q$), giving $\\neg p \\to \\neg q$ (the **inverse** of $p \\to q$).',
    },
    {
      id: 'g307-t2-q32',
      topicId: 'propositional-logic',
      difficulty: 'calculation',
      question:
        'Under $v(p)=1, v(q)=1, v(r)=0$, evaluate $\\neg p \\lor q \\to r$ using standard operator precedence.',
      options: [
        { id: 'a', text: '$0$' },
        { id: 'b', text: '$1$' },
        { id: 'c', text: 'Ambiguous without brackets' },
        { id: 'd', text: 'True only if $p=0$' },
      ],
      correctAnswer: 'a',
      explanation:
        'By precedence, $\\neg p \\lor q \\to r$ parses as $((\\neg p) \\lor q) \\to r$. Substituting: $((\\neg 1) \\lor 1) \\to 0 = (0 \\lor 1) \\to 0 = 1 \\to 0 = 0$.',
    },
    {
      id: 'g307-t2-q33',
      topicId: 'propositional-logic',
      difficulty: 'calculation',
      question:
        'How many rows in the truth table of $(p \\lor q) \\land (\\neg p \\lor \\neg q)$ evaluate to $1$?',
      options: [
        { id: 'a', text: '$1$ row' },
        { id: 'b', text: '$2$ rows' },
        { id: 'c', text: '$3$ rows' },
        { id: 'd', text: '$4$ rows' },
      ],
      correctAnswer: 'b',
      explanation:
        '$(p \\lor q) \\land (\\neg p \\lor \\neg q)$ is true when at least one is $1$ and at least one is $0$ (i.e., $(0,1)$ and $(1,0)$)—exactly **$2$ rows** (exclusive OR).',
    },
    {
      id: 'g307-t2-q34',
      topicId: 'propositional-logic',
      difficulty: 'conceptual',
      question:
        'Which relationship holds between **every tautology** and **satisfiability**?',
      options: [
        { id: 'a', text: 'Every tautology is satisfiable, but not every satisfiable formula is a tautology' },
        { id: 'b', text: 'Every satisfiable formula is a tautology, but not vice versa' },
        { id: 'c', text: 'A tautology is never satisfiable because it has no false rows' },
        { id: 'd', text: 'Tautologies and contingencies are mutually equivalent classifications' },
      ],
      correctAnswer: 'a',
      explanation:
        'A tautology is true in all rows, so it is certainly true in at least one row (satisfiable). A contingency is satisfiable without being a tautology.',
    },
    {
      id: 'g307-t2-q35',
      topicId: 'propositional-logic',
      difficulty: 'calculation',
      question:
        'If a formula $F$ is a **tautology**, what is the semantic classification of $\\neg F$?',
      options: [
        { id: 'a', text: 'A tautology' },
        { id: 'b', text: 'A contingency' },
        { id: 'c', text: 'A contradiction' },
        { id: 'd', text: 'Satisfiable but not valid' },
      ],
      correctAnswer: 'c',
      explanation:
        'Because $F$ evaluates to $1$ under every interpretation, $\\neg F$ evaluates to $0$ under every interpretation—making $\\neg F$ a **contradiction**.',
    },
    {
      id: 'g307-t2-q36',
      topicId: 'propositional-logic',
      difficulty: 'calculation',
      question:
        'For the formula $\\neg(p \\land q)$, what is the final column of its truth table ordered by $(p,q) = (0,0), (0,1), (1,0), (1,1)$?',
      options: [
        { id: 'a', text: '$1, 0, 0, 0$' },
        { id: 'b', text: '$1, 1, 1, 0$' },
        { id: 'c', text: '$0, 1, 1, 1$' },
        { id: 'd', text: '$0, 0, 0, 1$' },
      ],
      correctAnswer: 'b',
      explanation:
        '$p \\land q$ produces $0, 0, 0, 1$, so its negation $\\neg(p \\land q)$ produces **$1, 1, 1, 0$** (matching $\\neg p \\lor \\neg q$ by De Morgan’s Law).',
    },
  ],
};
