import React, { useId } from 'react';

/** Crayon grain and slightly uneven cut edges, applied to everything inside an svg. */
export function useCrayon() {
  const id = `crayon-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const defs = (
    <defs>
      <filter id={id} x="-3%" y="-3%" width="106%" height="106%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="edge" />
        <feDisplacementMap in="SourceGraphic" in2="edge" scale="5" result="cut" />
        <feTurbulence type="fractalNoise" baseFrequency="0.5 0.22" numOctaves="2" seed="9" />
        <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -7 3.1" result="flecks" />
        <feComponentTransfer in="flecks" result="faint">
          <feFuncA type="linear" slope="0.22" />
        </feComponentTransfer>
        <feComposite in="faint" in2="cut" operator="in" result="grain" />
        <feMerge>
          <feMergeNode in="cut" />
          <feMergeNode in="grain" />
        </feMerge>
      </filter>
    </defs>
  );
  return { defs, filter: `url(#${id})` };
}

interface ArtProps {
  className?: string;
}

export function PaperCircle({ className, fill = 'var(--brand-gold)' }: ArtProps & { fill?: string }) {
  const { defs, filter } = useCrayon();
  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden="true">
      {defs}
      <path
        filter={filter}
        fill={fill}
        d="M203 12c58-2 108 21 143 63 31 38 46 84 41 133-6 56-33 107-79 140-42 30-94 42-145 31-55-11-101-44-128-93C9 238 5 183 25 131 44 82 82 43 130 24c23-9 48-11 73-12z"
      />
    </svg>
  );
}

export function Pencil({ className }: ArtProps) {
  const { defs, filter } = useCrayon();
  return (
    <svg viewBox="0 0 240 900" className={className} aria-hidden="true">
      {defs}
      <g filter={filter}>
        <path fill="var(--brand-gold-100)" d="M20 600h200l1 36-70 190H89L18 636z" />
        <path fill="var(--brand-gold)" d="M22 0h196l3 632q-35 44-68 6-33 42-67 0-34 40-68-4z" />
        <path fill="var(--brand-gold-dark)" d="M153 0h65l3 632q-35 44-68 6z" />
        <path fill="var(--ink-900)" d="M89 822l62 1-31 72z" />
      </g>
    </svg>
  );
}

export function Scribble({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 220 120" className={className} aria-hidden="true" fill="none">
      <path
        stroke="currentColor"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8 74C52 48 108 24 164 12 126 38 82 62 44 90c48-18 104-38 160-46-36 18-74 40-104 66 22-8 42-14 62-16"
      />
    </svg>
  );
}
