export interface QuizQuestion {
  question: string;
  options: Array<{ text: string; isCorrect: boolean }>;
  explanation: string;
  /** Page of the student's material the answer comes from. */
  page?: number;
}

const normalise = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

/** Accepts the shapes models return: an array, or an object holding one. */
export function toQuestionList(parsed: unknown): unknown[] {
  if (Array.isArray(parsed)) return parsed;
  if (parsed && typeof parsed === 'object') {
    const { questions, quiz } = parsed as Record<string, unknown>;
    if (Array.isArray(questions)) return questions;
    if (Array.isArray(quiz)) return quiz;
  }
  return [];
}

/**
 * Returns a usable question, or null. A question without exactly one correct
 * option is dropped: guessing the answer would teach the student a mistake.
 */
export function cleanQuestion(raw: unknown): QuizQuestion | null {
  if (!raw || typeof raw !== 'object') return null;
  const { question, options, explanation, page } = raw as Record<string, unknown>;
  if (typeof question !== 'string' || !question.trim() || !Array.isArray(options)) return null;

  const cleaned = options
    .map((option) => ({ text: String(option?.text ?? '').trim(), isCorrect: option?.isCorrect === true }))
    .filter((option) => option.text);
  const distinct = new Set(cleaned.map((option) => option.text.toLowerCase()));
  if (cleaned.length < 2 || cleaned.length > 5 || distinct.size !== cleaned.length) return null;
  if (cleaned.filter((option) => option.isCorrect).length !== 1) return null;

  return {
    question: question.trim(),
    options: cleaned,
    explanation: typeof explanation === 'string' ? explanation.trim() : '',
    ...(Number.isInteger(page) && (page as number) > 0 ? { page: page as number } : {}),
  };
}

export const questionKey = (question: QuizQuestion) => normalise(question.question);

/** Models favour the first position for the right answer, so mix them up. */
export function shuffleOptions(question: QuizQuestion, random = Math.random): QuizQuestion {
  if (question.options.length <= 2) return question;
  const options = [...question.options];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return { ...question, options };
}

/**
 * Checks that a quoted sentence really is in the source. Small differences in
 * punctuation or a dropped word are fine; invented quotes are not.
 */
export function isQuoteInSource(quote: unknown, source: string): boolean {
  if (typeof quote !== 'string') return false;
  const words = normalise(quote).split(' ').filter(Boolean);
  if (words.length === 0) return false;
  const haystack = ` ${normalise(source)} `;
  if (haystack.includes(` ${words.join(' ')} `)) return true;
  if (words.length < 4) return false;
  let hits = 0;
  const total = words.length - 2;
  for (let i = 0; i < total; i++) if (haystack.includes(` ${words.slice(i, i + 3).join(' ')} `)) hits++;
  return hits / total >= 0.6;
}
