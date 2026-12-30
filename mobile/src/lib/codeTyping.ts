/** What the code editor does by itself while someone types: closes brackets and quotes, and keeps the indentation. */

export interface Edit {
  text: string;
  /** Where the cursor should go, or null to leave it to the keyboard. */
  cursor: number | null;
}

const PAIRS: Record<string, string> = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'", '`': '`' };
const CLOSERS = new Set(Object.values(PAIRS));
const INDENT = '  ';
const isWord = (letter: string | undefined) => letter !== undefined && /\w/.test(letter);

/** Where the one new character went, or -1 when this was not one character being typed. */
function typedAt(before: string, after: string, cursor: number): number {
  if (after.length !== before.length + 1) return -1;
  const fits = (at: number) => at >= 0 && after.slice(0, at) === before.slice(0, at) && after.slice(at + 1) === before.slice(at);
  // The cursor settles which one it was in a row of the same character. It may be reported before or after the change.
  if (fits(cursor)) return cursor;
  if (fits(cursor - 1)) return cursor - 1;
  let at = 0;
  while (at < before.length && before[at] === after[at]) at++;
  return fits(at) ? at : -1;
}

export function afterTyping(before: string, after: string, cursor: number): Edit {
  const text = after.replace(/\t/g, INDENT);
  const at = typedAt(before, after, cursor);
  if (text !== after) return { text, cursor: at === -1 ? null : at + INDENT.length };
  if (at === -1) return { text, cursor: null };
  const letter = after[at];
  const next = after[at + 1];

  if (letter === '\n') {
    const line = after.slice(after.lastIndexOf('\n', at - 1) + 1, at);
    const indent = /^ */.exec(line)?.[0] ?? '';
    const last = line.trimEnd().slice(-1);
    const deeper = '([{:'.includes(last) && last !== '' ? indent + INDENT : indent;
    if (!deeper) return { text, cursor: null };
    // Between a pair, the closing half goes on a line of its own.
    const tail = '([{'.includes(last) && last !== '' && PAIRS[last] === next ? `\n${indent}` : '';
    return { text: after.slice(0, at + 1) + deeper + tail + after.slice(at + 1), cursor: at + 1 + deeper.length };
  }

  // Typing the closing half that is already there steps over it.
  if (CLOSERS.has(letter) && next === letter) return { text: before, cursor: at + 1 };

  const close = PAIRS[letter];
  if (!close || isWord(next)) return { text, cursor: null };
  // An apostrophe in a word is not the start of a quote.
  if (close === letter && (isWord(after[at - 1]) || after[at - 1] === letter)) return { text, cursor: null };
  return { text: after.slice(0, at + 1) + close + after.slice(at + 1), cursor: at + 1 };
}

export type Direction = 'left' | 'right' | 'up' | 'down';

/** Where the cursor lands. Up and down keep the column when the other line is long enough. */
export function nextPosition(text: string, { start, end }: { start: number; end: number }, direction: Direction): number {
  if (direction === 'left') return Math.max(0, start - 1);
  if (direction === 'right') return Math.min(text.length, end + 1);
  const lineStart = start === 0 ? 0 : text.lastIndexOf('\n', start - 1) + 1;
  const column = start - lineStart;
  if (direction === 'up') {
    if (lineStart === 0) return start;
    const above = lineStart === 1 ? 0 : text.lastIndexOf('\n', lineStart - 2) + 1;
    return Math.min(above + column, lineStart - 1);
  }
  const lineEnd = text.indexOf('\n', start);
  if (lineEnd === -1) return start;
  const belowEnd = text.indexOf('\n', lineEnd + 1);
  return Math.min(lineEnd + 1 + column, belowEnd === -1 ? text.length : belowEnd);
}
