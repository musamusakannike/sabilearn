/**
 * Writes src/lib/mathCss.ts: KaTeX's stylesheet with its fonts inside, so maths shows
 * without a connection. Run it again after updating katex:  node scripts/build-math-css.js
 *
 * assets/fonts/*.woff are Latin subsets of Instrument Sans (SIL Open Font License), for the
 * words around the maths. Fonts loaded by the app cannot be used inside a web view.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const katexDir = path.join(root, 'node_modules/katex/dist');
const base64 = (file) => fs.readFileSync(file).toString('base64');

// Handwriting, blackletter and typewriter letters are left out: courses do not use them, and they double the size.
const KEEP = ['AMS-Regular', 'Main-Regular', 'Main-Bold', 'Main-Italic', 'Math-Italic', 'Size1-Regular', 'Size2-Regular', 'Size3-Regular', 'Size4-Regular', 'Caligraphic-Regular'];

const css = fs.readFileSync(path.join(katexDir, 'katex.min.css'), 'utf8').replace(/@font-face\{[^}]*\}/g, (rule) => {
  const name = /fonts\/KaTeX_([\w-]+)\.woff2/.exec(rule)?.[1];
  if (!KEEP.includes(name)) return '';
  return rule.replace(/src:[^;}]*/, `src:url(data:font/woff2;base64,${base64(path.join(katexDir, `fonts/KaTeX_${name}.woff2`))}) format("woff2")`);
});

const face = (weight, file) => `@font-face{font-family:"Sabi Text";font-weight:${weight};src:url(data:font/woff;base64,${base64(path.join(root, 'assets/fonts', file))}) format("woff")}`;
const text = face(400, 'InstrumentSans-400Regular-latin.woff') + face(600, 'InstrumentSans-600SemiBold-latin.woff');

fs.writeFileSync(
  path.join(root, 'src/lib/mathCss.ts'),
  `/* Made by scripts/build-math-css.js. Do not edit. */\n/* eslint-disable */\nexport const KATEX_CSS = ${JSON.stringify(css)};\nexport const TEXT_FONT_CSS = ${JSON.stringify(text)};\n`
);
