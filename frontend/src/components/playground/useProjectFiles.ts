'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { PlaygroundProject } from '@/lib/playground/types';
import { usePlaygroundStore } from '@/store/playground.store';

const SAVE_AFTER_MS = 700;

/** The open project's code. Saves shortly after typing stops, and again when the student leaves. */
export function useProjectFiles(project: PlaygroundProject) {
  const id = project.localId;
  const [files, setFiles] = useState(project.files);
  const [unsaved, setUnsaved] = useState(false);
  const [source, setSource] = useState(project.files);
  const current = useRef(files);
  /** Edits not saved yet, or null. */
  const latest = useRef<Record<string, string> | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // A newer copy can arrive from the account while the editor is open. Typing wins over it.
  if (project.files !== source) {
    setSource(project.files);
    if (!unsaved) setFiles(project.files);
  }

  useEffect(() => {
    current.current = files;
  }, [files]);

  const save = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    if (!latest.current) return;
    void usePlaygroundStore.getState().updateProject(id, { files: latest.current });
    latest.current = null;
    setUnsaved(false);
  }, [id]);

  const change = useCallback(
    (file: string, value: string) => {
      const next = { ...current.current, [file]: value };
      current.current = next;
      latest.current = next;
      setFiles(next);
      setUnsaved(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(save, SAVE_AFTER_MS);
    },
    [save]
  );

  useEffect(() => {
    window.addEventListener('pagehide', save);
    return () => {
      window.removeEventListener('pagehide', save);
      save();
      void usePlaygroundStore.getState().syncNow();
    };
  }, [save]);

  return { files, unsaved, change, save };
}
