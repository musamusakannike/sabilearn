import React from 'react';
import { Plus } from 'lucide-react';
import { faqs } from '@/lib/faqs';

export default function Faq() {
  return (
    <section id="faq" className="bg-(--surface-page) py-20 text-(--ink-900) lg:py-28">
      <div className="mx-auto grid max-w-[1360px] gap-10 px-5 sm:px-8 lg:grid-cols-12">
        <h2 className="text-4xl leading-none font-extrabold sm:text-5xl lg:col-span-4">Before you sign up</h2>
        <div className="faq border-t-2 [--rule:var(--ink-900)] lg:col-span-8">
          {faqs.map((faq) => (
            <details key={faq.question} className="border-b [--rule:var(--line)]">
              <summary className="flex min-h-16 items-center justify-between gap-6 py-5 text-lg font-semibold hover:text-(--brand-violet-600) lg:text-xl">
                {faq.question}
                <Plus className="size-6 shrink-0" aria-hidden />
              </summary>
              <p className="max-w-[65ch] pb-7 leading-relaxed text-(--ink-700)">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
