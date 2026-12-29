import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-for-development';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

export const generateToken = (payload: { id: string; role: string }): string => {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
};

/** False for a session that was issued before the account's password was last reset. */
export const isSessionCurrent = (issuedAt: number | undefined, passwordChangedAt?: Date | null): boolean => {
  if (!passwordChangedAt) return true;
  // JWTs store whole seconds, so compare in seconds.
  return (issuedAt ?? 0) >= Math.floor(passwordChangedAt.getTime() / 1000);
};

export const verifyToken = (token: string): any => {
  return jwt.verify(token, JWT_SECRET);
};
