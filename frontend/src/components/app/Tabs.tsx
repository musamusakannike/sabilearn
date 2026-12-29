'use client';

import React from 'react';

interface TabsProps<T extends string> {
  label: string;
  value: T;
  onChange: (value: T) => void;
  items: Array<{ value: T; label: string; count?: number }>;
}

/** Switches what a list below shows. Buttons with aria-pressed, because the list is filtered, not swapped for another panel. */
export default function Tabs<T extends string>({ label, value, onChange, items }: TabsProps<T>) {
  return (
    <div role="group" aria-label={label} data-scroll className="no-scrollbar -mx-4 flex gap-6 overflow-x-auto border-b px-4 sm:mx-0 sm:px-0">
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          aria-pressed={value === item.value}
          onClick={(event) => {
            onChange(item.value);
            // On a phone the last tabs can be half off the edge.
            event.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
          }}
          className={`min-h-12 shrink-0 border-b-[3px] font-semibold transition-colors duration-100 ${
            value === item.value ? 'text-(--ink-900) [--rule:var(--brand-violet)]' : 'text-(--ink-700) [--rule:transparent] hover:text-(--ink-900)'
          }`}
        >
          {item.label}
          {item.count !== undefined && <span className="ml-1.5 font-normal text-(--ink-700)">{item.count}</span>}
        </button>
      ))}
    </div>
  );
}
