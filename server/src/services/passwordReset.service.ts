import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import User from '../models/user.model';
import { sendEmail } from '../utils/email.util';
import { passwordResetHtml } from '../utils/engagementEmail.util';

export const RESET_LINK_LIFETIME_MS = 60 * 60 * 1000;
/** A second request inside this window sends nothing, so nobody can flood an inbox. */
export const RESEND_WAIT_MS = 60 * 1000;

const hashToken = (token: string) => crypto.createHash('sha256').update(token).digest('hex');

/** The token sits after the #, which browsers never send to servers or in the Referer header. */
export function resetUrl(token: string): string {
  const base = (process.env.CLIENT_URL || 'https://sabilearn.online').replace(/\/+$/, '');
  return `${base}/auth/reset-password#token=${token}`;
}

/** Emails a one-time link if the account exists. A newer link replaces the older one. */
export async function requestPasswordReset(email: string): Promise<void> {
  const user = await User.findOne({ email }).select('+passwordResetExpiresAt');
  if (!user) return;

  const now = Date.now();
  const lastSentAt = user.passwordResetExpiresAt ? user.passwordResetExpiresAt.getTime() - RESET_LINK_LIFETIME_MS : 0;
  if (now - lastSentAt < RESEND_WAIT_MS) return;

  const token = crypto.randomBytes(32).toString('base64url');
  const passwordResetHash = hashToken(token);
  await User.updateOne(
    { _id: user._id },
    { $set: { passwordResetHash, passwordResetExpiresAt: new Date(now + RESET_LINK_LIFETIME_MS) } }
  );

  const url = resetUrl(token);
  try {
    await sendEmail({
      to: user.email,
      subject: 'Set a new SabiLearn password',
      html: passwordResetHtml({ firstName: user.firstName, url }),
      text: `Set a new SabiLearn password: ${url}\n\nThe link works once and lasts one hour. If you did not ask for this, ignore this email.`,
    });
  } catch (error) {
    console.error('Failed to send password reset email:', error);
    // Nothing arrived, so let them ask again straight away.
    await User.updateOne({ _id: user._id, passwordResetHash }, { $unset: { passwordResetHash: 1, passwordResetExpiresAt: 1 } });
  }
}

/** Returns false when the link is unknown, expired or already used. */
export async function setPasswordWithToken(token: string, password: string): Promise<boolean> {
  const live = { passwordResetHash: hashToken(token), passwordResetExpiresAt: { $gt: new Date() } };
  if (!(await User.exists(live))) return false;

  const hashed = await bcrypt.hash(password, 10);
  // Matching on the token again here means two requests at once cannot both use it.
  const user = await User.findOneAndUpdate(live, {
    $set: { password: hashed, passwordChangedAt: new Date() },
    $unset: { passwordResetHash: 1, passwordResetExpiresAt: 1 },
  });
  return Boolean(user);
}
