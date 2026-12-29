'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import type { PlaygroundKind, PlaygroundProject } from '@/lib/playground/types';
import { timeAgo } from '@/lib/time';
import { usePlaygroundStore } from '@/store/playground.store';
import { useConfirm } from '@/components/app/Dialog';
import Menu from '@/components/app/Menu';
import Page from '@/components/app/Page';
import { EmptyState, LoadingRows } from '@/components/app/States';
import Tabs from '@/components/app/Tabs';
import { CreateProjectDialog, RenameDialog } from '@/components/playground/ProjectDialogs';

type Filter = 'all' | PlaygroundKind;

export default function PlaygroundPage() {
  const router = useRouter();
  const { projects, hydrated, syncing, lastConflict, hydrate, syncNow, createProject, duplicateProject, deleteProject, updateProject } = usePlaygroundStore();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [creating, setCreating] = useState(false);
  const [renaming, setRenaming] = useState<PlaygroundProject | null>(null);
  const [confirm, confirmDialog] = useConfirm();

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (lastConflict) toast.info('A newer copy from your account replaced the one on this device.');
  }, [lastConflict]);

  const shown = useMemo(() => {
    const words = query.trim().toLowerCase();
    return projects.filter((project) => (filter === 'all' || project.kind === filter) && project.name.toLowerCase().includes(words));
  }, [projects, query, filter]);

  const open = (project: PlaygroundProject) => router.push(`/dashboard/playground/${project.localId}`);

  const remove = async (project: PlaygroundProject) => {
    if (!(await confirm({ title: `Delete ${project.name}?`, body: 'Its code is deleted from this device and from your account.', confirmLabel: 'Delete project', danger: true }))) return;
    await deleteProject(project.localId);
    toast.success('Project deleted');
  };

  const createButton = (
    <button type="button" onClick={() => setCreating(true)} className="btn btn-gold">
      New project
    </button>
  );
  const waiting = projects.some((project) => project.syncState !== 'synced');

  return (
    <Page title="Playground" intro="Write web pages and Python in the browser." action={projects.length > 0 && createButton}>
      {!hydrated ? (
        <LoadingRows label="Loading your projects" />
      ) : !projects.length ? (
        <EmptyState title="No projects yet" action={createButton}>
          Try out what a lesson taught you, or start something of your own.
        </EmptyState>
      ) : (
        <>
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search your projects" placeholder="Search your projects" className="field mb-4 sm:max-w-sm" />
          <Tabs
            label="Kind of project"
            value={filter}
            onChange={setFilter}
            items={[
              { value: 'all', label: 'All' },
              { value: 'web', label: 'Web pages' },
              { value: 'python', label: 'Python' },
            ]}
          />
          {shown.length ? (
            <ul>
              {shown.map((project) => (
                <li key={project.localId} className="flex items-center gap-2 border-b">
                  <Link href={`/dashboard/playground/${project.localId}`} className="group min-w-0 flex-1 py-4">
                    <span className="block font-headline text-xl font-bold wrap-anywhere text-(--ink-900) underline-offset-4 group-hover:underline">{project.name}</span>
                    <span className="mt-0.5 block">
                      {project.kind === 'python' ? 'Python' : 'Web page'}, edited {timeAgo(project.updatedAt)}
                      {project.syncState !== 'synced' && '. Not in your account yet'}
                    </span>
                  </Link>
                  <Menu
                    label={`Options for ${project.name}`}
                    items={[
                      { label: 'Rename', onSelect: () => setRenaming(project) },
                      {
                        label: 'Make a copy',
                        onSelect: async () => {
                          const copy = await duplicateProject(project.localId);
                          if (copy) open(copy);
                        },
                      },
                      { label: 'Delete', danger: true, onSelect: () => remove(project) },
                    ]}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-8 text-lg">No project matches. Try another word or choose All.</p>
          )}
          <p className="mt-6 flex flex-wrap items-center gap-x-3">
            {waiting ? 'Some projects are only on this device.' : 'Your projects are saved in your account.'}
            <button type="button" onClick={() => void syncNow()} disabled={syncing} className="text-link min-h-11">
              {syncing ? 'Checking' : waiting ? 'Save to account' : 'Check for changes'}
            </button>
          </p>
        </>
      )}
      <CreateProjectDialog
        open={creating}
        onClose={() => setCreating(false)}
        onCreate={async (kind, name) => {
          setCreating(false);
          open(await createProject(kind, name));
        }}
      />
      <RenameDialog
        open={Boolean(renaming)}
        name={renaming?.name ?? ''}
        onClose={() => setRenaming(null)}
        onRename={async (name) => {
          if (!renaming) return;
          await updateProject(renaming.localId, { name });
          void syncNow();
        }}
      />
      {confirmDialog}
    </Page>
  );
}
