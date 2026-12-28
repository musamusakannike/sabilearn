'use client';

import React, { useId } from 'react';
import { Check } from 'lucide-react';
import type { Choice } from '@/lib/study';

const focusRing = 'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-(--brand-violet)';

interface FieldProps<T> {
  label: string;
  choices: Choice<T>[];
  value: T;
  onChange: (value: T) => void;
}

/** Pick one: large cards with a line of explanation. */
export function CardChoice<T extends string>({ label, choices, value, onChange, columns = 2 }: FieldProps<T> & { columns?: 2 | 3 }) {
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-3 text-base font-bold text-foreground">{label}</legend>
      <div className={`grid gap-2.5 ${columns === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
        {choices.map((choice) => {
          const selected = choice.value === value;
          return (
            <label
              key={choice.value}
              className={`cursor-pointer rounded-xl border p-4 transition-colors ${focusRing} ${
                selected
                  ? 'border-(--brand-violet) bg-(--brand-violet-100)'
                  : 'border-(--line) bg-(--surface-card) hover:border-(--ink-300)'
              }`}
            >
              <input type="radio" name={name} className="sr-only" checked={selected} onChange={() => onChange(choice.value)} />
              <span className="flex items-center justify-between gap-2 text-sm font-bold text-foreground">
                {choice.label}
                {selected && <Check className="size-4 shrink-0 text-(--brand-violet)" aria-hidden />}
              </span>
              {choice.hint && <span className="mt-1 block text-sm text-(--ink-500)">{choice.hint}</span>}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

const pill = (selected: boolean) =>
  `inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors ${focusRing} ${
    selected
      ? 'border-(--brand-violet) bg-(--brand-violet-100) text-(--brand-violet-600)'
      : 'border-(--line) bg-(--surface-card) text-(--ink-700) hover:border-(--ink-300)'
  }`;

/** Pick one: short labels in a row. */
export function PillChoice<T extends string | number>({ label, choices, value, onChange }: FieldProps<T>) {
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold text-foreground">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {choices.map((choice) => (
          <label key={choice.value} className={pill(choice.value === value)}>
            <input type="radio" name={name} className="sr-only" checked={choice.value === value} onChange={() => onChange(choice.value)} />
            {choice.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Pick any number. `atLeastOne` stops the last one being cleared. */
export function PillMulti({
  label,
  choices,
  value,
  onChange,
  atLeastOne = false,
}: {
  label: string;
  choices: Choice<string>[];
  value: string[];
  onChange: (value: string[]) => void;
  atLeastOne?: boolean;
}) {
  const toggle = (item: string) => {
    const next = value.includes(item) ? value.filter((v) => v !== item) : [...value, item];
    if (next.length || !atLeastOne) onChange(next);
  };
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold text-foreground">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {choices.map((choice) => {
          const selected = value.includes(choice.value);
          return (
            <label key={choice.value} className={pill(selected)}>
              <input type="checkbox" className="sr-only" checked={selected} onChange={() => toggle(choice.value)} />
              {selected && <Check className="size-3.5" aria-hidden />}
              {choice.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
