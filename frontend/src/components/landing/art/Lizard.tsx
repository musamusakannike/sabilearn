import React from 'react';
import { useCrayon } from './Paper';

/**
 * The SabiLearn agama: gold head, violet body, banded tail.
 * DESIGN_RULES.md section 4 says how it may be used.
 */

const GOLD = 'var(--brand-gold)';
const GOLD_DARK = 'var(--brand-gold-dark)';
const VIOLET_DARK = 'var(--brand-violet-600)';
const INK = 'var(--ink-900)';

/** Head in profile, facing left. Neck joins at about (250, 190). */
function Head({ asleep = false }: { asleep?: boolean }) {
  return (
    <g>
      <path
        fill={GOLD}
        d="M22 128c4-22 30-36 62-50 24-12 44-34 78-40 46-8 88 14 104 54 16 42 6 92-26 116-30 22-72 14-104 2-32-10-66-16-92-32-16-10-26-28-22-50z"
      />
      <path fill={GOLD_DARK} d="M238 208c-30 22-72 14-104 2 30-2 60-14 76-38 12 14 20 26 28 36z" />
      <path stroke={INK} strokeWidth="7" strokeLinecap="round" fill="none" d="M32 150c34 14 74 20 112 10 10-3 17-9 20-17" />
      <path fill={INK} d="M36 118c4-4 10-5 13-1-2 6-9 7-13 1z" />
      {asleep ? (
        <path stroke={INK} strokeWidth="8" strokeLinecap="round" fill="none" d="M128 98c10 12 32 13 44 1" />
      ) : (
        <>
          <ellipse cx="150" cy="92" rx="27" ry="29" fill="#fff" />
          <ellipse cx="140" cy="100" rx="13" ry="16" fill={INK} />
        </>
      )}
    </g>
  );
}

const Crest = () => (
  <path fill={INK} d="M208 40l18-26 6 34 24-18-4 34 27-8-13 31 26 2-20 24z" />
);

/** Sitting up with an open exercise book. */
export function LizardReading({ className, body = 'var(--brand-violet)' }: { className?: string; body?: string }) {
  const { defs, filter } = useCrayon();
  return (
    <svg viewBox="0 0 620 640" className={className} aria-hidden="true">
      {defs}
      <g filter={filter}>
        {/* tail */}
        <path
          fill={body}
          d="M330 560c70 34 150 22 190-34 34-50 20-112-10-160-16-26-14-54 8-72-4 28 10 46 28 74 40 62 54 140 12 202-50 74-160 86-244 40z"
        />
        <path fill={INK} d="M541 418c12 26 18 54 17 82l-40-6c1-22-3-44-12-64z" />
        {/* body */}
        <path
          fill={body}
          d="M262 214c44-22 102-10 128 36 30 54 44 128 36 196-8 72-44 134-120 140-78 6-134-34-142-108-8-82 32-226 98-264z"
        />
        <path fill={VIOLET_DARK} d="M404 392c40 14 62 58 52 104-10 48-46 82-104 86-18-60-6-150 52-190z" />
        {/* feet */}
        <path fill={VIOLET_DARK} d="M196 560c40-8 92-4 122 14 10 8 6 26-10 28H176c-26-2-22-34 20-42z" />
        <path fill={VIOLET_DARK} d="M344 566c40-10 86-6 112 12 10 10 4 26-12 26H330c-24-4-18-32 14-38z" />
        {/* head, tipped down towards the page */}
        <g transform="translate(96 30) rotate(-9 200 160)">
          <Crest />
          <Head />
        </g>
        {/* book */}
        <path fill={INK} d="M54 356l118 34 122-46 12 154-130 48-126-36z" />
        <path fill="var(--surface-page)" d="M64 342c40-6 78 6 108 34 30-32 72-50 114-50l10 150c-44 0-84 16-118 48-32-26-68-38-108-34z" />
        <path stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" d="M172 378l6 142" />
        <path
          stroke="var(--brand-violet)"
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
          d="M88 372c20 0 40 6 58 16M90 402c20 0 40 6 58 16M92 432c18 0 34 4 48 12M198 396c20-18 44-28 68-30M200 426c20-18 44-28 68-30M202 456c14-12 30-20 46-24"
        />
        {/* arm over the book */}
        <path fill={VIOLET_DARK} d="M392 330c10 40-10 88-62 104-22 8-46 10-62 2-8-6-6-20 4-24 40-10 72-36 82-82z" />
      </g>
    </svg>
  );
}

/** Head and neck, rising from the bottom edge. The head nods. */
export function LizardHead({ className, nodding }: { className?: string; nodding?: boolean }) {
  const { defs, filter } = useCrayon();
  return (
    <svg viewBox="0 0 400 420" className={className} aria-hidden="true">
      {defs}
      <g filter={filter}>
        <path fill="var(--brand-violet)" d="M212 190c50-18 108 8 124 62 14 52 22 112 24 180H148c2-90 12-210 64-242z" />
        <path fill={VIOLET_DARK} d="M320 224c22 50 38 130 40 208h-70c10-70 14-150 30-208z" />
      </g>
      <g
        filter={filter}
        className={nodding ? 'nod' : undefined}
        style={{ transformBox: 'view-box', transformOrigin: '250px 230px' }}
      >
        <g transform="translate(18 26)">
          <Crest />
          <Head asleep={nodding} />
        </g>
      </g>
    </svg>
  );
}

/** Asleep along the top of a closed textbook. */
export function LizardAsleep({ className }: { className?: string }) {
  const { defs, filter } = useCrayon();
  return (
    <svg viewBox="0 0 1000 440" className={className} aria-hidden="true">
      {defs}
      <g filter={filter}>
        {/* book */}
        <path fill={INK} d="M70 262h800c14 0 20 10 20 20v128c0 12-8 20-20 20H70c-40 0-60-34-60-84s20-84 60-84z" />
        <path fill="var(--surface-page)" d="M84 288h806v116H84c-26 0-38-24-38-58s12-58 38-58z" />
        <path stroke="var(--ink-300)" strokeWidth="4" d="M90 316h800M80 346h810M90 376h800" />
        {/* tail over the edge */}
        <path fill="var(--brand-violet)" d="M640 196c110-14 236-14 292 46 40 46 34 110 6 168-8 14-26 6-22-10 14-50 10-90-20-116-46-36-150-34-256-24z" />
        <path fill={INK} d="M880 206c22 8 40 20 53 36l-34 32c-10-10-22-18-38-24z" />
        {/* body */}
        <path fill="var(--brand-violet)" d="M250 262c-6-70 60-126 170-132 120-6 230 28 280 84 16 20 12 48-10 48z" />
        <path fill={VIOLET_DARK} d="M560 262c-6-52 30-88 74-84 46 4 76 40 74 84z" />
        <path fill={VIOLET_DARK} d="M300 262c20-34 62-46 92-28 14 10 12 28-4 28z" />
        <g transform="translate(66 62) rotate(-4 160 120)">
          <Crest />
          <Head asleep />
        </g>
      </g>
    </svg>
  );
}
