'use client';

import React, { useEffect, useRef } from 'react';
import { toast } from 'sonner';

export interface PythonOutput {
  stdout: string;
  stderr: string;
}

export default function PythonConsole({ output, status }: { output: PythonOutput | null; status: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [output]);

  const text = output ? [output.stdout, output.stderr].filter(Boolean).join('\n') : '';
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Output copied');
    } catch {
      toast.error('Your browser blocked copying. Select the text instead.');
    }
  };

  return (
    <div className="on-ink flex h-full flex-col bg-(--ink-900) text-white">
      <div className="flex min-h-12 shrink-0 items-center justify-between gap-4 border-b px-4 [--rule:var(--ink-700)]">
        <h2 className="font-semibold">Output</h2>
        <p role="status" className="ml-auto">
          {status}
        </p>
        {text && (
          <button type="button" onClick={copy} className="min-h-11 font-semibold underline underline-offset-4">
            Copy
          </button>
        )}
      </div>
      <div ref={box} tabIndex={0} role="region" aria-label="Program output" className="min-h-0 flex-1 overflow-auto p-4 font-mono text-[15px] leading-6">
        {text ? (
          <>
            {output?.stdout && <pre className="break-words whitespace-pre-wrap">{output.stdout}</pre>}
            {output?.stderr && <pre className="mt-2 break-words whitespace-pre-wrap text-(--brand-gold)">{output.stderr}</pre>}
          </>
        ) : (
          <p className="font-text">{output ? 'The program finished and printed nothing.' : 'Run your code to see what it prints.'}</p>
        )}
      </div>
    </div>
  );
}
