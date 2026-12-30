/** The video id in a YouTube address, or null when it is not one. */
export function youTubeId(source: string): string | null {
  const text = source.trim();
  if (/^[\w-]{11}$/.test(text)) return text;
  return /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/|v\/))([\w-]{11})/.exec(text)?.[1] ?? null;
}
