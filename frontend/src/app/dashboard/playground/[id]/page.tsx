'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Play } from 'lucide-react';
import { toast } from 'sonner';
import { defaultFiles, PYTHON_FILES, WEB_FILES } from '@/lib/playground/templates';
import type { PlaygroundProject } from '@/lib/playground/types';
import { usePlaygroundStore } from '@/store/playground.store';
import { useConfirm } from '@/components/app/Dialog';
import Menu from '@/components/app/Menu';
import Page from '@/components/app/Page';
import MonacoEditor from '@/components/playground/MonacoEditor';
import { RenameDialog } from '@/components/playground/ProjectDialogs';
import PyodideRunner, { PyodideRunnerHandle } from '@/components/playground/PyodideRunner';
import PythonConsole, { PythonOutput } from '@/components/playground/PythonConsole';
import WebPreview from '@/components/playground/WebPreview';
import { useProjectFiles } from '@/components/playground/useProjectFiles';

const PYTHON_STATUS: Record<string, string> = { loading: 'Loading Python', running: 'Running', finished: 'Finished', error: 'Stopped by an error' };
const MIN_SPLIT = 30;
const MAX_SPLIT = 75;

export default function PlaygroundEditorPage() {
  const { id } = useParams<{ id: string }>();
  const { projects, hydrated, syncing, hydrate } = usePlaygroundStore();
  const project = projects.find((item) => item.localId === id);

  useEffect(() => {
    if (!hydrated) void hydrate();
  }, [hydrate, hydrated]);

  if (project) return <Workspace key={id} project={project} />;
  // The project may only be in the account, so wait for that before saying it is missing.
  if (!hydrated || syncing) {
    return (
      <p role="status" className="p-6">
        Opening your project
      </p>
    );
  }
  return (
    <div className="px-4 sm:px-6 lg:px-10">
      <Page narrow title="This project is not here" intro="It was deleted, or it was made on another device and not saved to your account.">
        <Link href="/dashboard/playground" className="btn btn-gold">
          See your projects
        </Link>
      </Page>
    </div>
  );
}

function Workspace({ project }: { project: PlaygroundProject }) {
  const router = useRouter();
  const { updateProject, duplicateProject, deleteProject, syncNow } = usePlaygroundStore();
  const { files, unsaved, change, save } = useProjectFiles(project);
  const isPython = project.kind === 'python';
  const names: readonly string[] = isPython ? PYTHON_FILES : WEB_FILES;

  const [file, setFile] = useState(names[0]);
  const [phoneView, setPhoneView] = useState<'code' | 'result'>('code');
  const [runs, setRuns] = useState(0);
  const [output, setOutput] = useState<PythonOutput | null>(null);
  const [status, setStatus] = useState('');
  const [running, setRunning] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [split, setSplit] = useState(55);
  const [confirm, confirmDialog] = useConfirm();
  const python = useRef<PyodideRunnerHandle>(null);
  const panes = useRef<HTMLDivElement>(null);

  const run = useCallback(() => {
    if (running) return;
    setPhoneView('result');
    if (!isPython) {
      setRuns((count) => count + 1);
      return;
    }
    setRunning(true);
    setOutput(null);
    python.current?.run(files['main.py'] ?? '');
  }, [running, isPython, files]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || document.querySelector('dialog[open]')) return;
      if (event.key === 'Enter') {
        event.preventDefault();
        run();
      } else if (event.key.toLowerCase() === 's') {
        event.preventDefault();
        save();
        void syncNow();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [run, save, syncNow]);

  const startAgain = async () => {
    if (!(await confirm({ title: `Start ${file} again?`, body: 'Your code in this file is replaced by the starting example.', confirmLabel: 'Replace my code', danger: true }))) return;
    change(file, defaultFiles(project.kind)[file] ?? '');
  };

  const remove = async () => {
    if (!(await confirm({ title: `Delete ${project.name}?`, body: 'Its code is deleted from this device and from your account.', confirmLabel: 'Delete project', danger: true }))) return;
    await deleteProject(project.localId);
    toast.success('Project deleted');
    router.replace('/dashboard/playground');
  };

  const resize = (next: number) => setSplit(Math.min(MAX_SPLIT, Math.max(MIN_SPLIT, next)));
  const saved = unsaved ? 'Saving' : project.syncState === 'synced' ? 'Saved' : 'Saved on this device';

  return (
    <div className="flex h-full flex-col">
      <header className="flex shrink-0 items-center gap-1 px-2 py-2 sm:gap-2 sm:px-4">
        <Link href="/dashboard/playground" aria-label="Back to your projects" className="icon-btn">
          <ArrowLeft className="size-5" aria-hidden />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-headline text-lg leading-tight font-bold text-(--ink-900)">{project.name}</h1>
          <p className="truncate text-sm">{saved}</p>
        </div>
        <Menu
          label="Project options"
          items={[
            { label: 'Rename', onSelect: () => setRenaming(true) },
            {
              label: 'Make a copy',
              onSelect: async () => {
                save();
                const copy = await duplicateProject(project.localId);
                if (copy) router.push(`/dashboard/playground/${copy.localId}`);
              },
            },
            { label: `Start ${file} again`, onSelect: startAgain },
            { label: 'Delete project', danger: true, onSelect: remove },
          ]}
        />
        <button type="button" onClick={run} disabled={running} title="Ctrl+Enter" className="btn btn-gold btn-compact">
          <Play className="size-4 fill-current" aria-hidden />
          {running ? 'Running' : 'Run'}
        </button>
      </header>

      <div className="flex shrink-0 items-stretch justify-between gap-4 border-y px-3 sm:px-5">
        <div role="group" aria-label="Files" data-scroll className="no-scrollbar flex gap-5 overflow-x-auto">
          {names.map((name) => (
            <Pick
              key={name}
              label={name}
              on={file === name && phoneView === 'code'}
              desktopOn={file === name}
              onPick={() => {
                setFile(name);
                setPhoneView('code');
              }}
            />
          ))}
        </div>
        <div className="flex shrink-0 lg:hidden">
          <Pick label={isPython ? 'Output' : 'Preview'} on={phoneView === 'result'} onPick={() => setPhoneView('result')} />
        </div>
      </div>

      <div ref={panes} className="flex min-h-0 flex-1" style={{ '--split': `${split}%` } as React.CSSProperties}>
        <section aria-label="Code" className={`min-h-0 min-w-0 bg-white max-lg:flex-1 lg:w-(--split) ${phoneView === 'code' ? '' : 'max-lg:hidden'}`}>
          <MonacoEditor projectId={project.localId} file={file} value={files[file] ?? ''} onChange={(value) => change(file, value)} onRun={run} />
        </section>
        <div
          role="separator"
          aria-label="Width of the code"
          aria-orientation="vertical"
          aria-valuemin={MIN_SPLIT}
          aria-valuemax={MAX_SPLIT}
          aria-valuenow={Math.round(split)}
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === 'ArrowLeft') resize(split - 5);
            if (event.key === 'ArrowRight') resize(split + 5);
          }}
          onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
          onPointerMove={(event) => {
            const box = panes.current?.getBoundingClientRect();
            if (box && event.currentTarget.hasPointerCapture(event.pointerId)) resize(((event.clientX - box.left) / box.width) * 100);
          }}
          className="hidden w-2 shrink-0 cursor-col-resize touch-none bg-(--line) hover:bg-(--ink-300) lg:block"
        />
        <section aria-label={isPython ? 'Output' : 'Preview'} className={`min-h-0 min-w-0 flex-1 ${phoneView === 'result' ? '' : 'max-lg:hidden'}`}>
          {isPython ? <PythonConsole output={output} status={status} /> : <WebPreview files={files} runs={runs} />}
        </section>
      </div>

      {isPython && (
        <PyodideRunner
          ref={python}
          onStatus={(next) => setStatus(PYTHON_STATUS[next] ?? '')}
          onResult={({ stdout, stderr }) => {
            setRunning(false);
            setOutput({ stdout, stderr });
          }}
        />
      )}
      <RenameDialog
        open={renaming}
        name={project.name}
        onClose={() => setRenaming(false)}
        onRename={async (name) => {
          await updateProject(project.localId, { name });
          void syncNow();
        }}
      />
      {confirmDialog}
    </div>
  );
}

/** On phones the result is one more choice beside the files. On desktop both are visible, so only the file is marked. */
function Pick({ label, on, desktopOn = on, onPick }: { label: string; on: boolean; desktopOn?: boolean; onPick: () => void }) {
  return (
    <button type="button" aria-pressed={desktopOn} onClick={onPick} className={`min-h-11 shrink-0 border-b-[3px] font-semibold text-(--ink-700) hover:text-(--ink-900) ${on ? 'max-lg:text-(--ink-900) max-lg:[--rule:var(--brand-violet)]' : 'max-lg:[--rule:transparent]'} ${desktopOn ? 'lg:text-(--ink-900) lg:[--rule:var(--brand-violet)]' : 'lg:[--rule:transparent]'}`}>
      {label}
    </button>
  );
}
