import { Request, Response, NextFunction } from 'express';

/** Characters of notes sent with one request, about 5,000 words. */
export const MAX_NOTES_LENGTH = 30_000;
export const MAX_QUESTION_LENGTH = 2_000;

const tooLong = (what: string, length: number, max: number): string =>
  `${what} ${length.toLocaleString('en-GB')} characters long. The most is ${max.toLocaleString('en-GB')}.`;

export const validateSummarize = (req: Request, res: Response, next: NextFunction): void => {
  const { text } = req.body;
  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    res.status(400).json({ success: false, message: 'Text content is required for summarization.' });
    return;
  }
  if (text.length > MAX_NOTES_LENGTH) {
    res.status(400).json({ success: false, message: tooLong('Your text is', text.length, MAX_NOTES_LENGTH) });
    return;
  }
  next();
};

export const validateGenerateQuiz = (req: Request, res: Response, next: NextFunction): void => {
  const { topic } = req.body;
  if (!topic || typeof topic !== 'string' || topic.trim().length === 0) {
    res.status(400).json({ success: false, message: 'Topic is required to generate quiz questions.' });
    return;
  }
  next();
};

export const validateGenerateFlashcards = (req: Request, res: Response, next: NextFunction): void => {
  const { topic } = req.body;
  if (!topic || typeof topic !== 'string' || topic.trim().length === 0) {
    res.status(400).json({ success: false, message: 'Topic is required to generate flashcards.' });
    return;
  }
  next();
};

export const validateQA = (req: Request, res: Response, next: NextFunction): void => {
  const { question, context } = req.body;
  if (!question || typeof question !== 'string' || question.trim().length === 0) {
    res.status(400).json({ success: false, message: 'Question string is required.' });
    return;
  }
  if (question.length > MAX_QUESTION_LENGTH) {
    res.status(400).json({ success: false, message: tooLong('Your question is', question.length, MAX_QUESTION_LENGTH) });
    return;
  }
  if (context !== undefined && context !== null && typeof context !== 'string') {
    res.status(400).json({ success: false, message: 'Notes must be text.' });
    return;
  }
  if (context && context.length > MAX_NOTES_LENGTH) {
    res.status(400).json({ success: false, message: tooLong('Your notes are', context.length, MAX_NOTES_LENGTH) });
    return;
  }
  next();
};

export const validateCourseQuiz = (req: Request, res: Response, next: NextFunction): void => {
  const { count, difficulty } = req.body;
  const errors: string[] = [];

  if (count !== undefined && (typeof count !== 'number' || count < 1 || count > 20)) {
    errors.push('Count must be a number between 1 and 20.');
  }

  if (difficulty !== undefined && !['easy', 'medium', 'hard'].includes(difficulty)) {
    errors.push('Difficulty must be one of: easy, medium, hard.');
  }

  if (errors.length > 0) {
    res.status(400).json({ success: false, errors });
    return;
  }
  next();
};

export const validateTopicQuiz = (req: Request, res: Response, next: NextFunction): void => {
  const { count, difficulty } = req.body;
  const errors: string[] = [];

  if (count !== undefined && (typeof count !== 'number' || count < 1 || count > 20)) {
    errors.push('Count must be a number between 1 and 20.');
  }

  if (difficulty !== undefined && !['easy', 'medium', 'hard'].includes(difficulty)) {
    errors.push('Difficulty must be one of: easy, medium, hard.');
  }

  if (errors.length > 0) {
    res.status(400).json({ success: false, errors });
    return;
  }
  next();
};

export const validateExplainLesson = (req: Request, res: Response, next: NextFunction): void => {
  const { mode, stepContent, question } = req.body;
  const validModes = ['eli5', 'analogy', 'custom'];

  if (!mode || !validModes.includes(mode)) {
    res.status(400).json({
      success: false,
      message: 'A valid mode is required: "eli5", "analogy", or "custom".',
    });
    return;
  }

  if (!stepContent && !question) {
    res.status(400).json({
      success: false,
      message: 'Either stepContent or question must be provided.',
    });
    return;
  }

  next();
};
