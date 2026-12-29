import katex from 'katex';

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Turns text with $inline$ and $$block$$ maths into HTML. Everything outside the maths is escaped. */
export function renderMathHtml(text: string): string {
  return text
    .split(/(\$\$[\s\S]*?\$\$|\$[^$\n]+?\$)/g)
    .map((part) => {
      const block = part.startsWith('$$') && part.endsWith('$$') && part.length > 4;
      const inline = !block && part.startsWith('$') && part.endsWith('$') && part.length > 2;
      if (!block && !inline) return escapeHtml(part);
      return katex.renderToString(block ? part.slice(2, -2) : part.slice(1, -1), {
        displayMode: block,
        throwOnError: false,
      });
    })
    .join('');
}

/** A readable name for short maths, such as "6 over s + 7". KaTeX output gives buttons no accessible name. */
export function speakMath(text: string): string {
  return text
    .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1 over $2')
    .replace(/\^\{?([^{}\s]+)\}?/g, ' to the power $1')
    .replace(/[$\\{}]/g, '')
    .replace(/-/g, ' minus ')
    .replace(/\+/g, ' plus ')
    .replace(/\s+/g, ' ')
    .trim();
}
