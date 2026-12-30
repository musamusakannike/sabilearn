import katex from 'katex';

export interface Formula {
  tex: string;
  block: boolean;
}

/* Code first, so a dollar sign inside code is left alone. A price such as $5 is not maths:
   the opening sign must touch the formula and the closing one must not be followed by a digit.
   Backticks never sit inside maths, so "$6, `a$b`" is left alone. */
const TOKENS =
  /(```[\s\S]*?(?:```|$)|`[^`\n]+`)|\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$(?=\S)([^$\n`]*?[^\s`])\$(?!\d)|\$ ([^$\n`]+?) \$/g;

const HOLE = /\uE000(\d+)\uE001/g;

/** Takes the maths out before Markdown can read its underscores and backslashes as formatting. */
export function pullMaths(source: string): { text: string; formulas: Formula[] } {
  const formulas: Formula[] = [];
  const text = source.replace(TOKENS, (match, code, dollars, brackets, parens, inline, spaced) => {
    if (code) return match;
    formulas.push({ tex: (dollars ?? brackets ?? parens ?? inline ?? spaced).trim(), block: dollars !== undefined || brackets !== undefined });
    return `\uE000${formulas.length - 1}\uE001`;
  });
  return { text, formulas };
}

export const fillMaths = (text: string, fill: (index: number) => string): string => text.replace(HOLE, (_, index) => fill(Number(index)));

/** Drops the $ or \[ around a formula that was stored with them. */
export const bareTex = (tex: string): string => tex.trim().replace(/^(\$\$?|\\\[|\\\()([\s\S]*?)(\$\$?|\\\]|\\\))$/, '$2').trim();

export const texToHtml = ({ tex, block }: Formula): string => {
  const html = katex.renderToString(tex, { throwOnError: false, displayMode: block, output: 'htmlAndMathml' });
  return block ? `<span class="wide">${html}</span>` : html;
};

const NAMES: Record<string, string> = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε', theta: 'θ', lambda: 'λ', mu: 'μ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ', omega: 'ω',
  Delta: 'Δ', Gamma: 'Γ', Theta: 'Θ', Lambda: 'Λ', Sigma: 'Σ', Phi: 'Φ', Omega: 'Ω',
  times: ' × ', cdot: ' · ', div: ' ÷ ', pm: ' ± ', leq: ' ≤ ', le: ' ≤ ', geq: ' ≥ ', ge: ' ≥ ', neq: ' ≠ ', ne: ' ≠ ', approx: ' ≈ ',
  in: ' ∈ ', notin: ' ∉ ', cup: ' ∪ ', cap: ' ∩ ', subset: ' ⊂ ', subseteq: ' ⊆ ', emptyset: '∅', varnothing: '∅', to: ' → ', rightarrow: ' → ', Rightarrow: ' ⇒ ', infty: '∞',
  ldots: '…', dots: '…', cdots: '…', '{': '{', '}': '}', ',': ' ', ';': ' ', ' ': ' ', quad: '  ', '%': '%',
};
const UP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻', '+': '⁺', n: 'ⁿ' };
const DOWN: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
const SPACED: Record<string, string> = { '=': ' = ', '+': ' + ', '<': ' < ', '>': ' > ', '*': ' ∗ ' };

/**
 * Short maths such as x^2 or A \cup B as ordinary text, which sits in the line and costs nothing to draw.
 * Null when it needs real typesetting: fractions, roots, matrices, or anything not listed above.
 */
export function plainTex(formula: Formula): string | null {
  const { tex } = formula;
  if (formula.block || tex.length > 60) return null;
  let out = '';
  let rest = tex;
  while (rest) {
    let match: RegExpExecArray | null;
    if ((match = /^\\(?:text|mathrm|operatorname)\{([^{}\\$]*)\}/.exec(rest))) out += match[1];
    else if ((match = /^\\mathbb\{([RNZQC])\}/.exec(rest))) out += { R: 'ℝ', N: 'ℕ', Z: 'ℤ', Q: 'ℚ', C: 'ℂ' }[match[1]];
    else if ((match = /^\\([a-zA-Z]+|[{}, ;%])/.exec(rest)) && match[1] in NAMES) out += NAMES[match[1]];
    else if ((match = /^([\^_])(?:\{([^{}]+)\}|(\w))/.exec(rest))) {
      const table = match[1] === '^' ? UP : DOWN;
      const letters = [...(match[2] ?? match[3])].map((letter) => table[letter]);
      if (letters.some((letter) => !letter)) return null;
      out += letters.join('');
    } else if ((match = /^-/.exec(rest))) out += /[\w)²³ⁿ}]\s*$/.test(out) ? ' − ' : '−';
    else if ((match = /^[=+<>*]/.exec(rest))) out += SPACED[match[0]];
    else if ((match = /^[A-Za-z0-9 .,:;!?()|/'[\]]/.exec(rest))) out += match[0];
    else return null;
    rest = rest.slice(match[0].length);
  }
  return out.replace(/ {2,}/g, ' ').trim();
}

/** For screen readers: "6 over s plus 7". */
export function speakMath(text: string): string {
  return text
    .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1 over $2')
    .replace(/\^\{?([^{}\s]+)\}?/g, ' to the power $1')
    .replace(/[$\\{}*`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
