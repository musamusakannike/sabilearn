/**
 * The choices a student makes instead of writing a prompt, and the exact
 * instructions each one turns into. Keep the values in step with
 * `studyOptions.ts` in the web and mobile apps.
 */

const CHOICES = {
  goal: ['understand', 'cram', 'revise', 'practice'],
  strictness: ['strict', 'balanced', 'expand'],
  length: ['short', 'standard', 'deep'],
  level: ['beginner', 'intermediate', 'advanced'],
  tone: ['simple', 'standard', 'academic'],
  language: ['english', 'pidgin'],
  quizDifficulty: ['easy', 'medium', 'hard', 'mixed'],
  feedback: ['instant', 'end'],
} as const;

const EXTRAS = ['examples', 'analogies', 'mnemonics', 'definitions', 'mistakes', 'exam_tips'] as const;
const QUESTION_STYLES = ['recall', 'application', 'calculation', 'scenario', 'true_false'] as const;

type Choice<K extends keyof typeof CHOICES> = (typeof CHOICES)[K][number];
export type Extra = (typeof EXTRAS)[number];
export type QuestionStyle = (typeof QUESTION_STYLES)[number];

export interface StudyOptions {
  goal: Choice<'goal'>;
  strictness: Choice<'strictness'>;
  length: Choice<'length'>;
  level: Choice<'level'>;
  tone: Choice<'tone'>;
  language: Choice<'language'>;
  extras: Extra[];
  /** Topics the student wants covered most. */
  focus: string;
  /** Anything else, in the student's own words. */
  instructions: string;
  questionCount: number;
  quizDifficulty: Choice<'quizDifficulty'>;
  questionStyles: QuestionStyle[];
  feedback: Choice<'feedback'>;
  /** 0 means untimed. */
  timeLimitMinutes: number;
}

export const MAX_QUESTIONS = 50;

const DEFAULTS: StudyOptions = {
  goal: 'understand',
  strictness: 'balanced',
  length: 'standard',
  level: 'beginner',
  tone: 'simple',
  language: 'english',
  extras: ['examples'],
  focus: '',
  instructions: '',
  questionCount: 10,
  quizDifficulty: 'mixed',
  questionStyles: ['recall', 'application'],
  feedback: 'end',
  timeLimitMinutes: 0,
};

const clampInt = (value: unknown, min: number, max: number, fallback: number) => {
  const n = Math.round(Number(value));
  return value !== undefined && value !== null && Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

const text = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

/** Turns untrusted input into complete options; unknown values become defaults. */
export function parseStudyOptions(input: unknown): StudyOptions {
  const raw = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const pick = <K extends keyof typeof CHOICES>(key: K): Choice<K> =>
    (CHOICES[key] as readonly unknown[]).includes(raw[key]) ? (raw[key] as Choice<K>) : (DEFAULTS[key] as Choice<K>);
  const pickMany = <T extends string>(allowed: readonly T[], value: unknown, fallback: T[]): T[] =>
    Array.isArray(value) ? allowed.filter((item) => value.includes(item)) : fallback;

  const styles = pickMany(QUESTION_STYLES, raw.questionStyles, DEFAULTS.questionStyles);
  return {
    goal: pick('goal'),
    strictness: pick('strictness'),
    length: pick('length'),
    level: pick('level'),
    tone: pick('tone'),
    language: pick('language'),
    extras: pickMany(EXTRAS, raw.extras, DEFAULTS.extras),
    focus: text(raw.focus, 300),
    instructions: text(raw.instructions, 2000),
    questionCount: clampInt(raw.questionCount, 3, MAX_QUESTIONS, DEFAULTS.questionCount),
    quizDifficulty: pick('quizDifficulty'),
    questionStyles: styles.length ? styles : DEFAULTS.questionStyles,
    feedback: pick('feedback'),
    timeLimitMinutes: clampInt(raw.timeLimitMinutes, 0, 180, DEFAULTS.timeLimitMinutes),
  };
}

export interface CourseShape {
  minChapters: number;
  maxChapters: number;
  minTopics: number;
  maxTopics: number;
}

export const COURSE_SHAPES: Record<StudyOptions['length'], CourseShape> = {
  short: { minChapters: 2, maxChapters: 3, minTopics: 1, maxTopics: 3 },
  standard: { minChapters: 3, maxChapters: 5, minTopics: 2, maxTopics: 4 },
  deep: { minChapters: 5, maxChapters: 8, minTopics: 3, maxTopics: 4 },
};

const GOAL_TEXT: Record<StudyOptions['goal'], string> = {
  understand:
    'The student wants to truly understand this. Build each idea from what comes before it, explain why it works, and only then give the formal version.',
  cram: 'The student has a test very soon. Put what is most likely to be examined first. Be direct: key facts, formulas, definitions and quick worked answers. Skip background and history.',
  revise:
    'The student has already studied this and is refreshing it. Be compact: summarise each idea, contrast things that are easily confused, and check recall often.',
  practice:
    'The student learns by doing. Keep explanations brief and spend most of the lesson on worked problems and check questions of increasing difficulty.',
};

const STRICTNESS_TEXT: Record<StudyOptions['strictness'], string> = {
  strict:
    "Use ONLY what is in the student's material. Do not add facts, examples, formulas or topics that are not there. Use its exact terms, symbols and definitions. If it does not cover something, leave it out.",
  balanced:
    "Follow the student's material for topics, terms, symbols and definitions. You may add short explanations, steps or examples where it is thin, but never contradict it or add new topics.",
  expand:
    "Use the student's material as the starting point. Cover all of it, then add useful background, examples and closely related ideas that a good textbook would include.",
};

const TONE_TEXT: Record<StudyOptions['tone'], string> = {
  simple: 'Use simple everyday words and short sentences. Define every technical term the first time it appears.',
  standard: 'Write in clear, plain English at the level of a good lecturer.',
  academic: 'Write in precise academic English suitable for university essays and exams.',
};

const EXTRA_TEXT: Record<Extra, string> = {
  examples: 'Include fully worked examples, step by step.',
  analogies: 'Use everyday analogies, preferably familiar in Nigeria, where they make an idea clearer.',
  mnemonics: 'Give short memory aids for lists, formulas and sequences.',
  definitions: 'Highlight key terms in bold with exam-ready definitions.',
  mistakes: 'Point out the mistakes students commonly make.',
  exam_tips: 'Say how each idea is usually examined and what earns the marks.',
};

const LANGUAGE_TEXT: Record<StudyOptions['language'], string> = {
  english: '',
  pidgin:
    'Explain in clear Nigerian Pidgin. Keep technical terms, formulas, definitions and anything the student must write in an exam in standard English.',
};

const DIFFICULTY_TEXT: Record<StudyOptions['quizDifficulty'], string> = {
  easy: 'Easy: direct questions that check the basics.',
  medium: 'Medium: questions that need understanding, not only memory.',
  hard: 'Hard: multi-step or subtle questions, with wrong options that catch common mistakes.',
  mixed: 'Mixed: about a third easy, a third medium and a third hard, getting harder as the quiz goes on.',
};

const STYLE_TEXT: Record<QuestionStyle, string> = {
  recall: 'recall of facts, terms and definitions',
  application: 'applying an idea to a new situation',
  calculation: 'calculations with numbers to work out (only where the material is quantitative)',
  scenario: 'short scenarios or cases to analyse',
  true_false: 'true/false statements, with exactly two options: "True" and "False"',
};

function sharedLines(o: StudyOptions, hasSource: boolean): string[] {
  return [
    hasSource ? `SOURCE RULE (most important): ${STRICTNESS_TEXT[o.strictness]}` : '',
    `STUDENT LEVEL: ${o.level}.`,
    LANGUAGE_TEXT[o.language] && `LANGUAGE: ${LANGUAGE_TEXT[o.language]}`,
    o.focus && `FOCUS: Give the most attention to: ${o.focus}.`,
    o.instructions && `STUDENT'S OWN REQUEST: ${o.instructions}`,
  ].filter(Boolean) as string[];
}

/** Instructions for planning and writing lessons. They override the base prompt. */
export function lessonInstructions(o: StudyOptions, hasSource: boolean): string {
  return [
    "STUDENT'S CHOICES (these override any conflicting rule above):",
    ...sharedLines(o, hasSource),
    `GOAL: ${GOAL_TEXT[o.goal]}`,
    `STYLE: ${TONE_TEXT[o.tone]}`,
    ...o.extras.map((extra) => `INCLUDE: ${EXTRA_TEXT[extra]}`),
    hasSource && o.strictness === 'strict'
      ? 'CHECK: Before answering, remove every fact, number, formula, equation, example and analogy that is not in the source, even where a rule above or an INCLUDE line asks for one.'
      : '',
  ]
    .filter(Boolean)
    .map((line, i) => (i ? `- ${line}` : line))
    .join('\n');
}

export function quizInstructions(o: StudyOptions, hasSource: boolean): string {
  return [
    "STUDENT'S CHOICES:",
    ...sharedLines(o, hasSource),
    `DIFFICULTY: ${DIFFICULTY_TEXT[o.quizDifficulty]}`,
    `QUESTION TYPES (spread evenly): ${o.questionStyles.map((style) => STYLE_TEXT[style]).join('; ')}.`,
    o.goal === 'cram' ? 'PRIORITY: Ask what a lecturer is most likely to set in a test.' : '',
  ]
    .filter(Boolean)
    .map((line, i) => (i ? `- ${line}` : line))
    .join('\n');
}
