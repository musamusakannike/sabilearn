'use client';

import React, { useId } from 'react';

interface SegmentedChoiceProps<T extends string> {
  label: string;
  name: string;
  choices: Array<{ value: T; label: string }>;
  value: T | '';
  onChange: (value: T) => void;
  error?: string;
  disabled?: boolean;
}

/** Pick one of a few short options, all visible at once. */
export default function SegmentedChoice<T extends string>({ label, name, choices, value, onChange, error, disabled }: SegmentedChoiceProps<T>) {
  const id = useId();
  return (
    <fieldset disabled={disabled} aria-describedby={error ? `${id}-note` : undefined}>
      <legend className="mb-2 font-semibold text-(--ink-900)">{label}</legend>
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${choices.length}, minmax(0, 1fr))` }}>
        {choices.map((choice) => (
          <label
            key={choice.value}
            className={`grid min-h-12 cursor-pointer place-items-center rounded border-[1.5px] px-1 text-center font-medium transition-colors duration-100 has-[:disabled]:cursor-not-allowed has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-(--brand-violet) ${
              value === choice.value
                ? 'bg-(--ink-900) text-white [--rule:var(--ink-900)]'
                : `bg-(--surface-card) text-(--ink-900) hover:[--rule:var(--ink-900)] ${error ? '[--rule:var(--danger-text)]' : '[--rule:var(--ink-500)]'}`
            }`}
          >
            <input
              type="radio"
              name={name}
              value={choice.value}
              checked={value === choice.value}
              onChange={() => onChange(choice.value)}
              className="sr-only"
            />
            {choice.label}
          </label>
        ))}
      </div>
      {error && (
        <p id={`${id}-note`} className="mt-1.5 text-sm font-medium text-(--danger-text)">
          {error}
        </p>
      )}
    </fieldset>
  );
}
