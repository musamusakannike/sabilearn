import React, { useEffect } from 'react';
import { color as palette } from '@/theme';
import { HTML_CSS, type MathHtmlProps } from './mathStyles';

let added = false;

/** In a browser each weight is its own family, as in the rest of the app. */
const WEIGHTS = '.rich strong,.rich th,.rich a,.rich h1,.rich h2,.rich h3,.rich h4{font-family:InstrumentSans-SemiBold}.rich em{font-family:InstrumentSans-Italic}';

/** The stylesheet holds its fonts, so it is only fetched once there is maths to show. */
function addStyles() {
  if (added) return;
  added = true;
  void import('@/lib/mathCss').then(({ KATEX_CSS }) => {
    const style = document.createElement('style');
    style.textContent = KATEX_CSS + HTML_CSS + WEIGHTS;
    document.head.append(style);
  });
}

/** Text with typeset maths, in a browser. */
export default function MathHtml({ html, label, size = 17, lineHeight = 1.55, color = palette.ink700, bold, inButton }: MathHtmlProps) {
  useEffect(addStyles, []);
  return (
    <div
      className="rich"
      aria-label={label}
      role={label ? 'img' : undefined}
      style={{ width: '100%', minWidth: 0, fontFamily: bold ? 'InstrumentSans-SemiBold' : 'InstrumentSans-Regular', fontSize: size, lineHeight, color, pointerEvents: inButton ? 'none' : undefined }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
