import React from 'react';

/** "Learn" sits on gold paper on light backgrounds and turns gold on dark ones, where gold text is readable. */
export default function Wordmark({ dark = false, className = '' }: { dark?: boolean; className?: string }) {
  return (
    <span className={`font-headline font-extrabold tracking-[-0.04em] whitespace-nowrap ${dark ? 'text-white' : 'text-(--ink-900)'} ${className}`}>
      Sabi{dark ? <span className="text-(--brand-gold)">Learn</span> : <span className="scrap">Learn</span>}
    </span>
  );
}
