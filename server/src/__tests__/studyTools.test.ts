import assert from 'node:assert/strict';
import test from 'node:test';
import { remainingUses, studyToolDay, studyToolLimit, studyToolMessage } from '../middlewares/studyToolLimit.middleware';
import { MAX_NOTES_LENGTH, MAX_QUESTION_LENGTH, validateQA, validateSummarize } from '../validations/ai.validation';

const run = (validate: typeof validateQA, body: unknown) => {
  let passed = false;
  let status = 0;
  const res = {
    status: (code: number) => {
      status = code;
      return res;
    },
    json: () => res,
  };
  validate({ body } as never, res as never, () => {
    passed = true;
  });
  return passed ? 'ok' : status;
};

test('free and all-access students get their own daily limit', () => {
  assert.equal(studyToolLimit(false), 10);
  assert.equal(studyToolLimit(true), 50);
  assert.match(studyToolMessage(false), /10 free.*50 a day/);
  assert.ok(!studyToolMessage(true).includes('subscribe'));
});

test('the count starts again each day and never goes below zero', () => {
  const day = studyToolDay(new Date('2026-03-01T23:59:59Z'));
  assert.equal(day, '2026-03-01');
  assert.equal(remainingUses(undefined, 10, day), 10);
  assert.equal(remainingUses({ day, count: 4 }, 10, day), 6);
  assert.equal(remainingUses({ day, count: 50 }, 10, day), 0);
  assert.equal(remainingUses({ day: '2026-02-28', count: 10 }, 10, day), 10);
});

test('text is required and has a maximum length', () => {
  assert.equal(run(validateSummarize, { text: 'a'.repeat(MAX_NOTES_LENGTH) }), 'ok');
  assert.equal(run(validateSummarize, { text: 'a'.repeat(MAX_NOTES_LENGTH + 1) }), 400);
  assert.equal(run(validateSummarize, { text: '   ' }), 400);
  assert.equal(run(validateSummarize, { text: { $ne: '' } }), 400);
});

test('a question needs text, and its notes are optional but limited', () => {
  assert.equal(run(validateQA, { question: 'Why?' }), 'ok');
  assert.equal(run(validateQA, { question: 'Why?', context: 'notes' }), 'ok');
  assert.equal(run(validateQA, { question: 'a'.repeat(MAX_QUESTION_LENGTH + 1) }), 400);
  assert.equal(run(validateQA, { question: 'Why?', context: 'a'.repeat(MAX_NOTES_LENGTH + 1) }), 400);
  assert.equal(run(validateQA, { question: 'Why?', context: ['a'] }), 400);
});
