import React from 'react';
import { Check } from 'lucide-react';
import { EXTRAS, FEEDBACK, LANGUAGES, STRICTNESS } from '@/lib/study';

const FILES = [
  { name: 'Week 4 slides.pptx', style: 'rotate-[-5deg] bg-(--surface-card)' },
  { name: 'Handout.pdf', style: 'rotate-[3deg] translate-x-10 bg-(--brand-violet) text-white' },
  { name: 'My summary.docx', style: 'rotate-[-2deg] translate-x-3 bg-(--ink-900) text-white' },
  { name: 'Page from my notebook.jpg', style: 'rotate-[4deg] translate-x-14 bg-(--surface-card)' },
];

const pill = 'inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold';

function Panel({ title, text, tone, children }: { title: string; text: string; tone: string; children: React.ReactNode }) {
  return (
    <li
      className={`flex w-[86vw] max-w-[760px] shrink-0 flex-col justify-between gap-8 p-6 sm:p-10 lg:w-[56vw] lg:max-w-[820px] lg:flex-row lg:gap-10 lg:p-12 ${tone}`}
    >
      <div className="lg:flex lg:w-[42%] lg:flex-col lg:justify-end">
        <h3 className="text-3xl leading-[1.02] font-bold lg:text-[2.75rem]">{title}</h3>
        <p className="mt-4 text-base leading-relaxed lg:text-lg">{text}</p>
      </div>
      <div className="flex min-h-[250px] flex-1 flex-col justify-center" aria-hidden="true">
        {children}
      </div>
    </li>
  );
}

export default function NotesToExam() {
  return (
    <section id="how-it-works" data-pin className="overflow-hidden bg-(--surface-card) py-20 lg:py-0">
      <div className="lg:flex lg:min-h-screen lg:flex-col lg:justify-center lg:gap-10 lg:py-14">
        <h2 className="mx-auto w-full max-w-[1360px] px-5 text-4xl leading-none font-extrabold text-(--ink-900) sm:px-8 lg:text-6xl">
          From the notes you have to the test you&nbsp;fear
        </h2>
        <div className="panel-window mt-10 lg:mt-0" tabIndex={0} role="region" aria-label="How it works, four steps">
          <ol data-track className="flex w-max gap-4 px-5 sm:px-8 lg:h-[min(64vh,620px)] lg:gap-6">
            <Panel
              title="Add what you have"
              text="PDFs, Word files, slides or photos of handwritten pages. Mix them if your notes are scattered."
              tone="bg-(--brand-gold) text-(--ink-900)"
            >
              <ul className="space-y-3">
                {FILES.map((file) => (
                  <li key={file.name} className={`w-fit px-5 py-4 text-sm font-semibold sm:text-base ${file.style}`}>
                    {file.name}
                  </li>
                ))}
              </ul>
            </Panel>

            <Panel
              title="Say how strict to be"
              text="If your lecturer sets questions straight from the slides, tell SabiLearn to use nothing else."
              tone="on-violet bg-(--brand-violet) text-white"
            >
              <ul className="space-y-3 text-(--ink-900)">
                {STRICTNESS.map((choice, i) => (
                  <li key={choice.value} className={`p-4 ${i === 0 ? 'bg-(--brand-gold)' : 'bg-(--surface-card)'}`}>
                    <span className="flex items-center justify-between font-semibold">
                      {choice.label}
                      {i === 0 && <Check className="size-5" />}
                    </span>
                    <span className="mt-1 block text-sm">{choice.hint}</span>
                  </li>
                ))}
              </ul>
            </Panel>

            <Panel
              title="Study it as a course"
              text="Your notes become short chapters with a quiz in every lesson. Pick what each lesson should include."
              tone="grid-paper bg-(--surface-page) text-(--ink-900)"
            >
              <p className="text-sm font-semibold">Include in lessons</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {EXTRAS.map((extra) => {
                  const on = ['examples', 'exam_tips', 'mistakes'].includes(extra.value);
                  return (
                    <span
                      key={extra.value}
                      className={`${pill} ${on ? 'bg-(--ink-900) text-white [--rule:var(--ink-900)]' : 'bg-(--surface-card)'}`}
                    >
                      {extra.label}
                    </span>
                  );
                })}
              </div>
              <p className="mt-7 text-sm font-semibold">Language</p>
              <div className="mt-3 flex gap-2">
                {LANGUAGES.map((language) => (
                  <span
                    key={language.value}
                    className={`${pill} ${language.value === 'pidgin' ? 'bg-(--ink-900) text-white [--rule:var(--ink-900)]' : 'bg-(--surface-card)'}`}
                  >
                    {language.label}
                  </span>
                ))}
              </div>
            </Panel>

            <Panel
              title="Sit it like the real thing"
              text="Set a time limit and hold the answers back until the end, so test day is not your first attempt."
              tone="on-ink bg-(--ink-900) text-white"
            >
              <p className="font-headline text-[clamp(4.5rem,9vw,8.5rem)] leading-none font-extrabold text-(--brand-gold)">20:00</p>
              <p className="mt-6 text-sm font-semibold">When should answers show?</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {FEEDBACK.map((choice) => (
                  <span
                    key={choice.value}
                    className={`${pill} [--rule:var(--ink-500)] ${choice.value === 'end' ? 'bg-(--brand-gold) text-(--ink-900)' : ''}`}
                  >
                    {choice.label}
                  </span>
                ))}
              </div>
            </Panel>
          </ol>
        </div>
      </div>
    </section>
  );
}
