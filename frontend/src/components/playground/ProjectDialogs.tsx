'use client';

import React, { useState } from 'react';
import type { PlaygroundKind } from '@/lib/playground/types';
import Dialog from '@/components/app/Dialog';
import TextField from '@/components/form/TextField';

const KINDS: Array<{ value: PlaygroundKind; label: string; detail: string }> = [
  { value: 'web', label: 'Web page', detail: 'HTML, CSS and JavaScript, with a preview' },
  { value: 'python', label: 'Python', detail: 'One file, with its output beside it' },
];

const Buttons = ({ form, label, onClose }: { form: string; label: string; onClose: () => void }) => (
  <>
    <button type="button" className="btn btn-outline" onClick={onClose}>
      Cancel
    </button>
    <button type="submit" form={form} className="btn btn-gold">
      {label}
    </button>
  </>
);

export function CreateProjectDialog({ open, onClose, onCreate }: { open: boolean; onClose: () => void; onCreate: (kind: PlaygroundKind, name: string) => void }) {
  return (
    <Dialog open={open} onClose={onClose} title="New project" footer={<Buttons form="new-project" label="Create project" onClose={onClose} />}>
      <CreateForm onCreate={onCreate} />
    </Dialog>
  );
}

function CreateForm({ onCreate }: { onCreate: (kind: PlaygroundKind, name: string) => void }) {
  const [kind, setKind] = useState<PlaygroundKind>('web');
  const [name, setName] = useState('');
  return (
    <form
      id="new-project"
      onSubmit={(event) => {
        event.preventDefault();
        onCreate(kind, name.trim());
      }}
    >
      <fieldset>
        <legend className="mb-2 font-semibold text-(--ink-900)">What are you making?</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {KINDS.map((item) => (
            <label
              key={item.value}
              className={`cursor-pointer rounded border-[1.5px] p-4 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-(--brand-violet) ${
                kind === item.value ? 'bg-(--ink-900) text-white [--rule:var(--ink-900)]' : 'text-(--ink-700) [--rule:var(--ink-500)] hover:[--rule:var(--ink-900)]'
              }`}
            >
              <input type="radio" name="kind" value={item.value} checked={kind === item.value} onChange={() => setKind(item.value)} className="sr-only" />
              <span className={`block font-semibold ${kind === item.value ? '' : 'text-(--ink-900)'}`}>{item.label}</span>
              <span className="mt-0.5 block">{item.detail}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-5">
        <TextField label="Name (optional)" name="name" value={name} onChange={(event) => setName(event.target.value)} maxLength={80} autoComplete="off" />
      </div>
    </form>
  );
}

export function RenameDialog({ name, open, onClose, onRename }: { name: string; open: boolean; onClose: () => void; onRename: (name: string) => void }) {
  return (
    <Dialog open={open} onClose={onClose} title="Rename project" footer={<Buttons form="rename-project" label="Save name" onClose={onClose} />}>
      <form
        id="rename-project"
        onSubmit={(event) => {
          event.preventDefault();
          const next = String(new FormData(event.currentTarget).get('name') ?? '').trim();
          if (next && next !== name) onRename(next);
          onClose();
        }}
      >
        <TextField label="Name" name="name" defaultValue={name} maxLength={80} required autoComplete="off" />
      </form>
    </Dialog>
  );
}
