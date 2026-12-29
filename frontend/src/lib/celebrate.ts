/** One burst in brand colors, for passing a chapter test or finishing a course. Nothing with reduced motion. */
export async function celebrate(): Promise<void> {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const { default: confetti } = await import('canvas-confetti');
  const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  confetti({
    particleCount: 110,
    spread: 85,
    startVelocity: 42,
    origin: { y: 0.65 },
    colors: [token('--brand-gold'), token('--brand-violet'), token('--ink-900')],
    disableForReducedMotion: true,
  });
}
