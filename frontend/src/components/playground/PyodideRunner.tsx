'use client';

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from 'react';

export interface PyodideRunnerHandle {
  run: (code: string) => void;
}

interface Props {
  onStatus?: (status: 'loading' | 'ready' | 'running' | 'finished' | 'error') => void;
  onResult?: (result: { stdout: string; stderr: string; ok: boolean }) => void;
}

interface Pyodide {
  setStdout: (options: { batched: (text: string) => void }) => void;
  setStderr: (options: { batched: (text: string) => void }) => void;
  loadPackagesFromImports: (code: string) => Promise<unknown>;
  runPythonAsync: (code: string) => Promise<unknown>;
}

const PYODIDE_INDEX = 'https://cdn.jsdelivr.net/pyodide/v0.28.3/full/';
const PYODIDE_URL = `${PYODIDE_INDEX}pyodide.js`;

const loader = () => (window as unknown as { loadPyodide?: (options: { indexURL: string }) => Promise<Pyodide> }).loadPyodide;

async function loadRuntime(): Promise<Pyodide> {
  if (!loader()) {
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = PYODIDE_URL;
      script.onload = () => resolve();
      script.onerror = () => {
        script.remove();
        reject(new Error('Python did not load. Check your connection, then run again.'));
      };
      document.head.appendChild(script);
    });
  }
  return loader()!({ indexURL: PYODIDE_INDEX });
}

/** Runs Python in the browser. Starts loading the runtime straight away, so the first run waits less. */
const PyodideRunner = forwardRef<PyodideRunnerHandle, Props>(function PyodideRunner({ onStatus, onResult }, ref) {
  const runtime = useRef<Promise<Pyodide> | null>(null);

  const ensure = useCallback(() => {
    runtime.current ??= loadRuntime().catch((error) => {
      runtime.current = null;
      throw error;
    });
    return runtime.current;
  }, []);

  useEffect(() => {
    // A failure here is shown when the student presses Run.
    ensure().catch(() => {});
  }, [ensure]);

  useImperativeHandle(ref, () => ({
    run: async (code) => {
      let stdout = '';
      let stderr = '';
      let ok = true;
      try {
        onStatus?.('loading');
        const python = await ensure();
        onStatus?.('running');
        python.setStdout({ batched: (text) => (stdout += `${text}\n`) });
        python.setStderr({ batched: (text) => (stderr += `${text}\n`) });
        // A package that cannot be fetched shows up as an import error when the code runs.
        await python.loadPackagesFromImports(code).catch(() => {});
        await python.runPythonAsync(code);
      } catch (error) {
        ok = false;
        stderr += `${stderr ? '\n' : ''}${error instanceof Error ? error.message : String(error)}\n`;
      }
      onResult?.({ stdout, stderr, ok });
      onStatus?.(ok ? 'finished' : 'error');
    },
  }));

  return null;
});

export default PyodideRunner;
