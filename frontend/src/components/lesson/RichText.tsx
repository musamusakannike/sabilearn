'use client';

import React, { useMemo } from 'react';
import katex from 'katex';
import Prose from '@/components/app/Prose';

const PIECES = /(`[^`]+?`)|\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$(?=\S)([^$\n]*?\S)\$(?!\d)|\$ ([^$\n]+?) \$|\*\*(.+?)\*\*|\[([^\]]+)\]\((https?:[^)\s]+)\)/g;

/**
 * One line of text with maths, `code`, **bold** and links: answer options, table cells, titles.
 * Not full Markdown, because an option such as "1. True" or "# id" must stay as typed.
 */
export function RichText({ text, className }: { text: string; className?: string }) {
  const parts = useMemo(() => split(text), [text]);
  return <span className={className}>{parts}</span>;
}

function split(text: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(PIECES)) {
    const [whole, code, dollars, brackets, parens, inline, spaced, bold, label, href] = match;
    if (match.index > last) out.push(text.slice(last, match.index));
    const tex = dollars ?? brackets ?? parens ?? inline ?? spaced;
    if (code) {
      out.push(
        <code key={match.index} className="rich-code">
          {code.slice(1, -1)}
        </code>
      );
    } else if (tex !== undefined) {
      const block = dollars !== undefined || brackets !== undefined;
      out.push(
        <span
          key={match.index}
          data-scroll={block || undefined}
          className={block ? 'my-2 block overflow-x-auto' : undefined}
          dangerouslySetInnerHTML={{ __html: katex.renderToString(tex.trim(), { throwOnError: false, displayMode: block, output: 'htmlAndMathml' }) }}
        />
      );
    } else if (bold) {
      out.push(<strong key={match.index}>{split(bold)}</strong>);
    } else if (href) {
      out.push(
        <a key={match.index} href={href} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-4">
          {label}
        </a>
      );
    }
    last = match.index + whole.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** A question or explanation. Longer ones may hold code samples or lists, which need full Markdown. */
export function RichBlock({ text, className }: { text: string; className?: string }) {
  return text.includes('\n') ? <Prose className={className}>{text}</Prose> : <RichText text={text} className={className} />;
}
