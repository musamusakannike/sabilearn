'use client';

import React, { useMemo, useState } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import katex from 'katex';
import SyntaxHighlighter from 'react-syntax-highlighter/dist/esm/prism-async-light';
import oneDark from 'react-syntax-highlighter/dist/esm/styles/prism/one-dark';

/* Comments in the stock theme are too faint to read on ink. */
const CODE_THEME = {
  ...oneDark,
  comment: { ...oneDark.comment, color: 'var(--ink-300)' },
  prolog: { ...oneDark.prolog, color: 'var(--ink-300)' },
  cdata: { ...oneDark.cdata, color: 'var(--ink-300)' },
};

/** Code on an ink block. Scrolls sideways inside itself, never the page. */
export function CodeBlock({ code, language }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="on-ink overflow-hidden rounded-md bg-(--ink-900) text-white">
      <div className="flex min-h-11 items-center justify-between pl-4 text-sm">
        <span>{language || 'text'}</span>
        <button type="button" onClick={copy} className="min-h-11 px-4 font-semibold hover:underline">
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <SyntaxHighlighter
        language={language || 'text'}
        style={CODE_THEME}
        customStyle={{ margin: 0, padding: '4px 16px 18px', background: 'transparent', fontSize: 15, lineHeight: 1.6 }}
        codeTagProps={{ style: { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace', background: 'none', textShadow: 'none' } }}
        tabIndex={0}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
}

const renderTex = (tex: string, displayMode: boolean) => katex.renderToString(tex, { throwOnError: false, displayMode, output: 'htmlAndMathml' });

export function MathBlock({ tex }: { tex: string }) {
  const html = useMemo(() => renderTex(tex.trim().replace(/^(\$\$?|\\\[|\\\()([\s\S]*?)(\$\$?|\\\]|\\\))$/, '$2').trim(), true), [tex]);
  return <div data-scroll className="overflow-x-auto py-1 text-[1.1em] text-(--ink-900) [&_.katex-display]:my-0" dangerouslySetInnerHTML={{ __html: html }} />;
}

type Formula = { tex: string; block: boolean };

/* Code first, so a dollar sign inside code is left alone. A price such as $5 is not maths:
   the opening sign must touch the formula and the closing one must not be followed by a digit. */
const TOKENS =
  /(```[\s\S]*?(?:```|$)|`[^`\n]+`)|\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$(?=\S)([^$\n]*?\S)\$(?!\d)|\$ ([^$\n]+?) \$/g;

/** Takes the maths out before Markdown can read its underscores and backslashes as formatting. */
function pullMaths(source: string) {
  const formulas: Formula[] = [];
  const text = source.replace(TOKENS, (match, code, dollars, brackets, parens, inline, spaced) => {
    if (code) return match;
    formulas.push({ tex: (dollars ?? brackets ?? parens ?? inline ?? spaced).trim(), block: dollars !== undefined || brackets !== undefined });
    return `\uE000${formulas.length - 1}\uE001`;
  });
  return { text, formulas };
}

interface Node {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
}

/** Puts the maths back as elements, and keeps the line breaks lesson authors typed. */
function restoreInline() {
  const visit = (node: Node, inLine: boolean) => {
    if (!node.children || node.tagName === 'pre') return;
    const keepsLines = inLine || node.tagName === 'p' || node.tagName === 'li';
    node.children = node.children.flatMap((child): Node[] => {
      if (child.type !== 'text' || !child.value) {
        visit(child, keepsLines);
        return [child];
      }
      const onlyBreaks = !child.value.trim();
      return child.value.split(/(\uE000\d+\uE001|\n)/).flatMap((part): Node[] => {
        if (!part) return [];
        const formula = part.match(/^\uE000(\d+)\uE001$/);
        if (formula) return [{ type: 'element', tagName: 'span', properties: { dataFormula: formula[1] }, children: [] }];
        if (part === '\n' && keepsLines && !onlyBreaks) return [{ type: 'element', tagName: 'br', properties: {}, children: [] }];
        return [{ type: 'text', value: part }];
      });
    });
  };
  return (tree: Node) => visit(tree, false);
}

/** Lesson text, explanations and AI answers: Markdown with maths, tables and code. */
export default function Prose({ children, className = '' }: { children: string; className?: string }) {
  const { text, formulas } = useMemo(() => pullMaths(children), [children]);
  const components = useMemo<Components>(
    () => ({
      // The screen already has an h1, so headings inside the text start one level down.
      h1: ({ children: inner }) => <h2>{inner}</h2>,
      a: ({ href, children: inner }) => (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {inner}
        </a>
      ),
      pre: ({ children: inner }) => <>{inner}</>,
      code: ({ className: name, children: inner }) => {
        const code = String(inner).replace(/\n$/, '');
        const language = /language-([\w+#-]+)/.exec(name || '')?.[1];
        if (language === 'latex' || language === 'math') return <MathBlock tex={code} />;
        return language || code.includes('\n') ? <CodeBlock code={code} language={language} /> : <code>{inner}</code>;
      },
      table: ({ children: inner }) => (
        <div data-scroll className="overflow-x-auto" tabIndex={0} role="group" aria-label="Table">
          <table>{inner}</table>
        </div>
      ),
      span: ({ node, children: inner }) => {
        const formula = formulas[Number(node?.properties?.dataFormula)];
        if (!formula) return <span>{inner}</span>;
        return <span className={formula.block ? 'my-3 block overflow-x-auto' : undefined} data-scroll={formula.block || undefined} dangerouslySetInnerHTML={{ __html: renderTex(formula.tex, formula.block) }} />;
      },
    }),
    [formulas]
  );
  return (
    <div className={`prose-sabi ${className}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[restoreInline]} components={components}>
        {text}
      </ReactMarkdown>
    </div>
  );
}
