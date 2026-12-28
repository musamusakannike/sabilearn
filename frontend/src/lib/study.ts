import api from './api';

/**
 * Study Studio: the choices offered when making a course or quiz from notes.
 * Values must match `server/src/utils/studyOptions.util.ts`. The mobile app has
 * the same file at `mobile/src/lib/study.ts`.
 */

export type StudyKind = 'course' | 'quiz';

export interface StudyOptions {
  goal: 'understand' | 'cram' | 'revise' | 'practice';
  strictness: 'strict' | 'balanced' | 'expand';
  length: 'short' | 'standard' | 'deep';
  level: 'beginner' | 'intermediate' | 'advanced';
  tone: 'simple' | 'standard' | 'academic';
  language: 'english' | 'pidgin';
  extras: string[];
  focus: string;
  instructions: string;
  questionCount: number;
  quizDifficulty: 'easy' | 'medium' | 'hard' | 'mixed';
  questionStyles: string[];
  feedback: 'instant' | 'end';
  timeLimitMinutes: number;
}

export interface Choice<T> {
  value: T;
  label: string;
  hint?: string;
}

export const DEFAULT_OPTIONS: StudyOptions = {
  goal: 'understand',
  strictness: 'balanced',
  length: 'standard',
  level: 'beginner',
  tone: 'simple',
  language: 'english',
  extras: ['examples', 'analogies'],
  focus: '',
  instructions: '',
  questionCount: 10,
  quizDifficulty: 'mixed',
  questionStyles: ['recall', 'application'],
  feedback: 'instant',
  timeLimitMinutes: 0,
};

/** One tap sets everything a student in that situation is likely to want. */
export const GOALS: Array<Choice<StudyOptions['goal']> & { hint: string; preset: Partial<StudyOptions> }> = [
  {
    value: 'understand',
    label: 'Understand it',
    hint: 'Clear explanations, built up step by step',
    preset: {
      length: 'standard',
      tone: 'simple',
      extras: ['examples', 'analogies'],
      questionCount: 10,
      quizDifficulty: 'mixed',
      questionStyles: ['recall', 'application'],
      feedback: 'instant',
      timeLimitMinutes: 0,
    },
  },
  {
    value: 'cram',
    label: 'Test is soon',
    hint: 'Only what is likely to come out',
    preset: {
      length: 'short',
      tone: 'simple',
      extras: ['definitions', 'exam_tips', 'mnemonics'],
      questionCount: 20,
      quizDifficulty: 'mixed',
      questionStyles: ['recall', 'application', 'calculation'],
      feedback: 'end',
      timeLimitMinutes: 20,
    },
  },
  {
    value: 'revise',
    label: 'Quick revision',
    hint: 'Refresh what you already learned',
    preset: {
      length: 'short',
      tone: 'standard',
      extras: ['definitions', 'mistakes'],
      questionCount: 10,
      quizDifficulty: 'medium',
      questionStyles: ['recall', 'true_false'],
      feedback: 'instant',
      timeLimitMinutes: 0,
    },
  },
  {
    value: 'practice',
    label: 'Practise a lot',
    hint: 'Worked problems and more questions',
    preset: {
      length: 'standard',
      tone: 'standard',
      extras: ['examples', 'mistakes'],
      questionCount: 30,
      quizDifficulty: 'hard',
      questionStyles: ['application', 'calculation', 'scenario'],
      feedback: 'instant',
      timeLimitMinutes: 0,
    },
  },
];

export const STRICTNESS: Array<Choice<StudyOptions['strictness']> & { hint: string }> = [
  { value: 'strict', label: 'Only my notes', hint: 'Nothing from outside your files. Best when your lecturer sets questions from the notes.' },
  { value: 'balanced', label: 'Notes first', hint: 'Follows your files, and explains the parts they rush through.' },
  { value: 'expand', label: 'Go beyond', hint: 'Covers your files, then adds background and related ideas.' },
];

export const LENGTHS: Array<Choice<StudyOptions['length']> & { hint: string }> = [
  { value: 'short', label: 'Short', hint: '2 to 3 chapters' },
  { value: 'standard', label: 'Standard', hint: '3 to 5 chapters' },
  { value: 'deep', label: 'Detailed', hint: '5 to 8 chapters' },
];

export const QUESTION_COUNTS = [5, 10, 20, 30, 50];
export const TIME_LIMITS = [0, 10, 20, 30, 60];

export const LEVELS: Choice<StudyOptions['level']>[] = [
  { value: 'beginner', label: 'New to me' },
  { value: 'intermediate', label: 'I know some' },
  { value: 'advanced', label: 'I know it well' },
];

export const TONES: Choice<StudyOptions['tone']>[] = [
  { value: 'simple', label: 'Simple words' },
  { value: 'standard', label: 'Normal' },
  { value: 'academic', label: 'Academic' },
];

export const LANGUAGES: Choice<StudyOptions['language']>[] = [
  { value: 'english', label: 'English' },
  { value: 'pidgin', label: 'Pidgin' },
];

export const EXTRAS: Choice<string>[] = [
  { value: 'examples', label: 'Worked examples' },
  { value: 'analogies', label: 'Everyday analogies' },
  { value: 'definitions', label: 'Key definitions' },
  { value: 'mnemonics', label: 'Memory tricks' },
  { value: 'mistakes', label: 'Common mistakes' },
  { value: 'exam_tips', label: 'Exam tips' },
];

export const DIFFICULTIES: Choice<StudyOptions['quizDifficulty']>[] = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
  { value: 'mixed', label: 'Mixed' },
];

export const QUESTION_STYLES: Choice<string>[] = [
  { value: 'recall', label: 'Facts and definitions' },
  { value: 'application', label: 'Applying ideas' },
  { value: 'calculation', label: 'Calculations' },
  { value: 'scenario', label: 'Case studies' },
  { value: 'true_false', label: 'True or false' },
];

export const FEEDBACK: Choice<StudyOptions['feedback']>[] = [
  { value: 'instant', label: 'After each question' },
  { value: 'end', label: 'At the end, like a test' },
];

export type Visibility = 'private' | 'unlisted' | 'public';
export const VISIBILITIES: Choice<Visibility>[] = [
  { value: 'private', label: 'Only me' },
  { value: 'unlisted', label: 'Anyone with the link' },
  { value: 'public', label: 'Everyone' },
];

export const applyGoal = (options: StudyOptions, goal: StudyOptions['goal']): StudyOptions => ({
  ...options,
  ...GOALS.find((g) => g.value === goal)!.preset,
  goal,
});

const labelOf = <T,>(choices: Choice<T>[], value: T) => choices.find((c) => c.value === value)?.label.toLowerCase() ?? '';

/** Says back, in one sentence, what the student is about to get. */
export function describeRequest(kind: StudyKind, options: StudyOptions, pageCount: number): string {
  const from = pageCount ? ` from ${pageCount} page${pageCount === 1 ? '' : 's'} of notes` : '';
  const rule = !pageCount
    ? ''
    : options.strictness === 'strict'
      ? ', using only what is in them'
      : options.strictness === 'expand'
        ? ', with extra background'
        : '';
  if (kind === 'quiz') {
    const time = options.timeLimitMinutes ? ` You will have ${options.timeLimitMinutes} minutes.` : '';
    const answers = options.feedback === 'instant' ? ' Answers show after each question.' : ' Answers show at the end.';
    const difficulty = options.quizDifficulty === 'mixed' ? '' : `${labelOf(DIFFICULTIES, options.quizDifficulty)} `;
    return `${options.questionCount} ${difficulty}questions${from}${rule}.${time}${answers}`;
  }
  const size = { short: 'A short course', standard: 'A course', deep: 'A detailed course' }[options.length];
  const chapters = LENGTHS.find((l) => l.value === options.length)!.hint;
  return `${size} of ${chapters}${from}${rule}, ${options.language === 'pidgin' ? 'in Pidgin' : `in ${labelOf(TONES, options.tone)}${options.tone === 'simple' ? '' : ' English'}`}, with a quiz in every lesson.`;
}

export interface StudySource {
  _id: string;
  title: string;
  status: 'reading' | 'ready' | 'failed';
  error?: string;
  pageCount: number;
  pagesDone: number;
  scannedCount: number;
  files: Array<{ name: string; pageCount: number; available: boolean }>;
  filesExpireAt?: string;
  createdAt: string;
}

export interface StudyPage {
  number: number;
  kind: 'typed' | 'scanned' | 'handwritten' | 'mixed' | 'blank';
  quality: 'good' | 'check' | 'failed';
  text: string;
}

export interface StudySourceDetail extends StudySource {
  /** Pages with words we were not sure about. */
  toCheck: number[];
  pages?: StudyPage[];
}

export interface StudyJob {
  _id: string;
  kind: StudyKind;
  status: 'queued' | 'running' | 'completed' | 'failed';
  progress: number;
  stage: string;
  title: string;
  error?: string;
  resultId?: string;
}

export interface StudyQuota {
  usedToday: number;
  remaining: number;
  dailyLimit: number;
  period: 'day' | 'month';
  isSubscribed: boolean;
  maxPages: number;
  maxScannedPages: number;
}

export const quotaText = (quota: StudyQuota) =>
  `${quota.remaining} of ${quota.dailyLimit} ${quota.isSubscribed ? '' : 'free '}left ${quota.period === 'day' ? 'today' : 'this month'}`;

export function readingText(source: StudySource): string {
  if (source.status === 'failed') return source.error || 'We could not read this.';
  if (source.status === 'ready') return `${source.pageCount} page${source.pageCount === 1 ? '' : 's'} ready`;
  if (!source.pageCount) return 'Getting ready to read…';
  return `Reading page ${Math.min(source.pagesDone + 1, source.pageCount)} of ${source.pageCount}…`;
}

export function errorText(error: unknown): string {
  const err = error as { response?: { data?: { message?: string } }; code?: string };
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.code === 'ECONNABORTED') return 'That took too long. Check your connection and try again.';
  return 'We could not reach SabiLearn. Check your connection and try again.';
}

const UPLOAD_TIMEOUT_MS = 10 * 60 * 1000;
const base = '/ai/study';

export const studyApi = {
  quota: () => api.get<{ data: StudyQuota }>(`${base}/quota`).then((r) => r.data.data),
  sources: () => api.get<{ data: StudySource[] }>(`${base}/sources`).then((r) => r.data.data),
  source: (id: string, withPages = false) =>
    api.get<{ data: StudySourceDetail }>(`${base}/sources/${id}`, { params: withPages ? { pages: 1 } : {} }).then((r) => r.data.data),
  upload: (form: FormData, onProgress: (fraction: number) => void, signal?: AbortSignal) =>
    api
      .post<{ data: StudySource }>(`${base}/sources`, form, {
        timeout: UPLOAD_TIMEOUT_MS,
        headers: { 'Content-Type': 'multipart/form-data' },
        signal,
        onUploadProgress: (event) => onProgress(event.total ? event.loaded / event.total : 0),
      })
      .then((r) => r.data.data),
  savePage: (id: string, page: number, text: string) => api.patch(`${base}/sources/${id}/pages/${page}`, { text }),
  original: (id: string, index: number) =>
    api.get<Blob>(`${base}/sources/${id}/files/${index}`, { responseType: 'blob' }).then((r) => r.data),
  removeSource: (id: string) => api.delete(`${base}/sources/${id}`),
  generate: (body: { kind: StudyKind; title: string; sourceIds: string[]; options: StudyOptions; visibility: Visibility }) =>
    api.post<{ data: StudyJob }>(`${base}/generate`, body).then((r) => r.data.data),
  job: (id: string) => api.get<{ data: StudyJob }>(`${base}/jobs/${id}`).then((r) => r.data.data),
  activeJobs: () => api.get<{ data: StudyJob[] }>(`${base}/jobs/active`).then((r) => r.data.data),
};
