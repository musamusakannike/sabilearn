type Named = { name?: string; firstName?: string; lastName?: string } | null | undefined;

/** Full name, or an empty string while the account is still loading. */
export const displayName = (person: Named): string =>
  [person?.firstName, person?.lastName].filter(Boolean).join(' ').trim() || person?.name?.trim() || '';

export function initials(person: Named): string {
  const words = displayName(person).split(/\s+/).filter(Boolean);
  return ((words[0]?.[0] ?? '') + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase();
}

/** An error whose message was written for students. */
export class ReadableError extends Error {
  readable = true;
}

/** The server's own message when it sent one, otherwise the fallback. */
export const errorMessage = (error: unknown, fallback: string): string => {
  const reason = error as { readable?: boolean; message?: string; response?: { data?: { message?: string } } } | undefined;
  return (reason?.readable ? reason.message : reason?.response?.data?.message) || fallback;
};
