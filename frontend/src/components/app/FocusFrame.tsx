'use client';

import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface FocusFrameProps {
  /** What is open, for screen readers and wide screens. */
  title: string;
  step: number;
  total: number;
  onClose: () => void;
  closeLabel: string;
  tools?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  /** Scrolls back to the top when this changes. */
  scrollKey?: React.Key;
}

/** One task on the screen: a lesson, a test or a quiz. Progress on top, the next action always at the bottom. */
export default function FocusFrame({ title, step, total, onClose, closeLabel, tools, footer, children, scrollKey }: FocusFrameProps) {
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    body.current?.scrollTo(0, 0);
  }, [scrollKey]);

  return (
    <div className="flex h-full flex-col bg-(--surface-page)">
      <header className="shrink-0 border-b">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-3 px-2 sm:px-6">
          <button type="button" onClick={onClose} aria-label={closeLabel} title={closeLabel} className="icon-btn">
            <X className="size-6" aria-hidden />
          </button>
          <p className="hidden max-w-80 truncate font-semibold text-(--ink-900) md:block">{title}</p>
          <div role="progressbar" aria-label={title} aria-valuemin={1} aria-valuemax={total} aria-valuenow={step} aria-valuetext={`${step} of ${total}`} className="flex h-2.5 min-w-0 flex-1 gap-1">
            {total <= 14 ? (
              Array.from({ length: total }, (_, index) => (
                <span key={index} className={`flex-1 rounded-sm transition-colors duration-200 ${index < step ? 'bg-(--brand-violet)' : 'bg-(--ink-100)'}`} />
              ))
            ) : (
              <span className="flex-1 overflow-hidden rounded-sm bg-(--ink-100)">
                <span className="block h-full origin-left bg-(--brand-violet) transition-transform duration-300" style={{ transform: `scaleX(${step / total})` }} />
              </span>
            )}
          </div>
          <span aria-hidden="true" className="shrink-0 text-sm font-semibold text-(--ink-900) tabular-nums">
            {step} of {total}
          </span>
          {tools}
        </div>
      </header>
      <div ref={body} className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl px-4 pt-8 pb-14 sm:px-6 sm:pt-12">{children}</div>
      </div>
      {footer && (
        <footer className="shrink-0 border-t pb-[env(safe-area-inset-bottom)]">
          <div className="mx-auto flex w-full max-w-3xl items-center gap-3 px-4 py-3 sm:justify-between sm:px-6">{footer}</div>
        </footer>
      )}
    </div>
  );
}
