'use client';

import React, { useId } from 'react';
import { Check } from 'lucide-react';
import type { Choice } from '@/lib/study';

const focusRing = 'has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-(--brand-violet)';

interface FieldProps<T> {
  label: string;
  choices: Choice<T>[];
  value: T;
  onChange: (value: T) => void;
}

const Legend = ({ children }: { children: React.ReactNode }) => <legend className="mb-2 font-headline text-xl font-bold text-(--ink-900)">{children}</legend>;

/** Pick one from a list, each with a line of explanation. */
export function ListChoice<T extends string>({ label, choices, value, onChange }: FieldProps<T>) {
  const name = useId();
  return (
    <fieldset>
      <Legend>{label}</Legend>
      <div className="border-t">
        {choices.map((choice) => {
          const selected = choice.value === value;
          return (
            <label key={choice.value} className={`flex cursor-pointer items-start gap-3 border-b px-3 py-3 transition-colors duration-100 ${focusRing} ${selected ? 'bg-(--brand-violet-100)' : 'hover:bg-(--surface-sunken)'}`}>
              <input type="radio" name={name} className="mt-1 size-5 shrink-0 accent-(--brand-violet) outline-none" checked={selected} onChange={() => onChange(choice.value)} />
              <span className="grid flex-1 gap-x-6 sm:grid-cols-[11rem_1fr]">
                <span className="font-semibold text-(--ink-900)">{choice.label}</span>
                {choice.hint && <span className="text-(--ink-700)">{choice.hint}</span>}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

const box = (selected: boolean) =>
  `inline-flex min-h-11 cursor-pointer items-center gap-2 rounded border-[1.5px] px-4 font-medium text-(--ink-900) transition-colors duration-100 ${focusRing} ${
    selected ? 'bg-(--brand-violet-100) [--rule:var(--brand-violet)]' : 'bg-(--surface-card) [--rule:var(--ink-500)] hover:[--rule:var(--ink-900)]'
  }`;

/** Pick one from short labels in a row. */
export function ShortChoice<T extends string | number>({ label, choices, value, onChange }: FieldProps<T>) {
  const name = useId();
  return (
    <fieldset>
      <Legend>{label}</Legend>
      <div className="flex flex-wrap gap-2">
        {choices.map((choice) => (
          <label key={choice.value} className={box(choice.value === value)}>
            <input type="radio" name={name} className="sr-only" checked={choice.value === value} onChange={() => onChange(choice.value)} />
            {choice.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

interface ShortMultiProps {
  label: string;
  choices: Choice<string>[];
  value: string[];
  onChange: (value: string[]) => void;
  atLeastOne?: boolean;
}

/** Pick any number. `atLeastOne` stops the last one being cleared. */
export function ShortMulti({ label, choices, value, onChange, atLeastOne = false }: ShortMultiProps) {
  const toggle = (item: string) => {
    const next = value.includes(item) ? value.filter((v) => v !== item) : [...value, item];
    if (next.length || !atLeastOne) onChange(next);
  };
  return (
    <fieldset>
      <Legend>{label}</Legend>
      <div className="flex flex-wrap gap-2">
        {choices.map((choice) => {
          const selected = value.includes(choice.value);
          return (
            <label key={choice.value} className={box(selected)}>
              <input type="checkbox" className="sr-only" checked={selected} onChange={() => toggle(choice.value)} />
              {selected && <Check className="size-4" strokeWidth={3} aria-hidden />}
              {choice.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
