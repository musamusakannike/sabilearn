'use client';

import React, { useId } from 'react';

/** On or off, saved straight away. */
export default function Switch({ label, hint, checked, onChange, disabled }: { label: string; hint?: string; checked: boolean; onChange: (next: boolean) => void; disabled?: boolean }) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-6 border-b py-4">
      <div>
        <p id={id} className="font-semibold text-(--ink-900)">
          {label}
        </p>
        {hint && <p id={`${id}-hint`}>{hint}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={id}
        aria-describedby={hint ? `${id}-hint` : undefined}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className="grid h-11 w-14 shrink-0 place-items-center"
      >
        <span className={`relative h-7 w-13 rounded-full border-2 transition-colors duration-150 ${checked ? 'bg-(--brand-violet) [--rule:var(--brand-violet)]' : 'bg-(--surface-card) [--rule:var(--ink-500)]'}`}>
          <span className={`absolute top-1/2 left-0.5 size-5 -translate-y-1/2 rounded-full transition-transform duration-150 ${checked ? 'translate-x-6 bg-white' : 'bg-(--ink-500)'}`} />
        </span>
      </button>
    </div>
  );
}
