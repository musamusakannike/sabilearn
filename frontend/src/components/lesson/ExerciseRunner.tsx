'use client';

import React, { useEffect, useRef, useState } from 'react';
import { TopicExercise } from '@/lib/types';
import Prose, { CodeBlock } from '@/components/app/Prose';

/** Write and run Python inside a lesson. Other languages can be read but not run here. */
export default function ExerciseRunner({ exercise }: { exercise: TopicExercise }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<{ stdout: string; stderr: string; ok: boolean } | null>(null);

  const language = exercise.language || 'python';
  const isPython = language === 'python';
  const expectedOutput = (exercise.expectedOutput || '').trim();
  const solution = (exercise.solution || '').trim();
  const passed = result && expectedOutput ? result.stdout.trim().includes(expectedOutput) : null;

  useEffect(() => {
    if (!isPython) return;
    const onMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      const data = event.data;
      if (!data || typeof data !== 'object') return;
      if (data.type === 'ready') {
        setReady(true);
        iframeRef.current?.contentWindow?.postMessage({ type: 'init', code: exercise.starterCode }, '*');
      } else if (data.type === 'result') {
        setRunning(false);
        setResult({ stdout: data.stdout || '', stderr: data.stderr || '', ok: data.ok });
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [isPython, exercise.starterCode]);

  const run = () => {
    setRunning(true);
    setResult(null);
    iframeRef.current?.contentWindow?.postMessage({ type: 'run' }, '*');
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      {exercise.instructions && <Prose>{exercise.instructions}</Prose>}

      {expectedOutput && (
        <div>
          <h2 className="font-headline text-xl font-bold text-(--ink-900)">Your code should print</h2>
          <pre data-scroll tabIndex={0} className="mt-2 overflow-x-auto rounded-md bg-(--surface-sunken) p-4 font-mono text-base text-(--ink-900)">
            {expectedOutput}
          </pre>
        </div>
      )}

      {isPython ? (
        <div>
          <iframe ref={iframeRef} src="/playground/exercise.html" title="Python editor and output" className="h-96 w-full rounded-md border bg-white" sandbox="allow-scripts allow-same-origin" />
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-3">
            <button type="button" onClick={run} disabled={!ready || running} className="btn btn-ink">
              {running ? 'Running' : ready ? 'Run code' : 'Loading Python'}
            </button>
            <p role="status" className={`font-semibold ${passed ? 'text-(--success-text)' : 'text-(--danger-text)'}`}>
              {passed === true && 'That matches the expected output.'}
              {passed === false && 'The output does not match yet. Compare it with the expected output above.'}
              {passed === null && result && !result.ok && 'Your code stopped with an error. The message is in the output.'}
            </p>
          </div>
        </div>
      ) : (
        <div>
          <CodeBlock code={exercise.starterCode || ''} language={language} />
          <p className="mt-3 text-base text-(--ink-700)">Only Python runs inside lessons. Try this one on your own computer.</p>
        </div>
      )}

      {solution && (
        <details className="border-t pt-2">
          <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-(--ink-900) underline underline-offset-4">Show a solution</summary>
          <div className="mt-3">
            <CodeBlock code={solution} language={language} />
          </div>
        </details>
      )}
    </div>
  );
}
