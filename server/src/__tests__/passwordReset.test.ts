import assert from 'node:assert/strict';
import test from 'node:test';
import { resetUrl } from '../services/passwordReset.service';
import { passwordResetHtml } from '../utils/engagementEmail.util';
import { isSessionCurrent } from '../utils/token.util';
import { validateResetPassword } from '../validations/auth.validation';

test('a password reset ends older sessions and keeps newer ones', () => {
  const changedAt = new Date('2026-01-01T12:00:00.700Z');
  const seconds = Math.floor(changedAt.getTime() / 1000);
  assert.equal(isSessionCurrent(seconds - 1, changedAt), false);
  assert.equal(isSessionCurrent(undefined, changedAt), false);
  assert.equal(isSessionCurrent(seconds, changedAt), true);
  assert.equal(isSessionCurrent(seconds - 1, undefined), true);
});

test('the reset link keeps its token out of server logs', () => {
  const before = process.env.CLIENT_URL;
  process.env.CLIENT_URL = 'https://example.com/';
  assert.equal(resetUrl('abc'), 'https://example.com/auth/reset-password#token=abc');
  if (before === undefined) delete process.env.CLIENT_URL;
  else process.env.CLIENT_URL = before;
});

test('the reset email escapes the name', () => {
  assert.ok(!passwordResetHtml({ firstName: '<b>Ada', url: 'https://example.com' }).includes('<b>Ada'));
});

test('reset requests need a text token and 8 characters', () => {
  const accepts = (body: unknown) => {
    let passed = false;
    const res = { status: () => res, json: () => res };
    validateResetPassword({ body } as never, res as never, () => { passed = true; });
    return passed;
  };
  assert.equal(accepts({ token: 'abc', password: 'longenough' }), true);
  assert.equal(accepts({ token: 'abc', password: 'short' }), false);
  assert.equal(accepts({ token: { $ne: null }, password: 'longenough' }), false);
  assert.equal(accepts({ password: 'longenough' }), false);
});
