import React from 'react';

/** Progress in violet on a visible track. Always give it a label for screen readers. */
export default function Progress({ value, label, className = '' }: { value: number; label: string; className?: string }) {
  const percent = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      role="progressbar"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={`h-2.5 overflow-hidden rounded-sm bg-(--ink-100) ${className}`}
    >
      <div
        className="h-full origin-left bg-(--brand-violet) transition-transform duration-300 ease-(--ease-paper)"
        style={{ transform: `scaleX(${percent / 100})` }}
      />
    </div>
  );
}
