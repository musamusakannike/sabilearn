'use client';

import React, { useState } from 'react';
import { Pause, Play } from 'lucide-react';

export interface StripItem {
  code: string;
  title: string;
}

function Items({ items }: { items: StripItem[] }) {
  return (
    <>
      {items.map((item) => (
        <li key={item.code + item.title} className="flex items-baseline gap-4 pr-14 whitespace-nowrap">
          <span className="font-headline text-xl font-bold text-(--brand-gold) sm:text-2xl">{item.code}</span>
          <span className="text-lg sm:text-xl">{item.title}</span>
        </li>
      ))}
    </>
  );
}

export default function CourseStrip({ items }: { items: StripItem[] }) {
  const [paused, setPaused] = useState(false);
  return (
    <section aria-label="Topics you can practise now" className="on-ink relative bg-(--ink-900) text-white">
      <div className="strip-window py-7 pr-16">
        <div className="strip-track" data-paused={paused}>
          <ul className="flex">
            <Items items={items} />
          </ul>
          <ul className="strip-copy flex" aria-hidden="true">
            <Items items={items} />
          </ul>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPaused(!paused)}
        aria-label={paused ? 'Play the moving list of topics' : 'Pause the moving list of topics'}
        className="strip-toggle absolute inset-y-0 right-0 grid w-16 place-items-center bg-(--ink-900) hover:text-(--brand-gold)"
      >
        {paused ? <Play className="size-5" aria-hidden /> : <Pause className="size-5" aria-hidden />}
      </button>
    </section>
  );
}
