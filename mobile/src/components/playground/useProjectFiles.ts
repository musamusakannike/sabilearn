import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import type { PlaygroundProject } from '@/lib/types';
import { usePlaygroundStore } from '@/store/playground.store';

const SAVE_AFTER_MS = 700;

/** The open project's code. Saves shortly after typing stops, and again when the student leaves the screen or the app. */
export function useProjectFiles(project: PlaygroundProject) {
  const id = project.localId;
  const [files, setFiles] = useState(project.files);
  const [unsaved, setUnsaved] = useState(false);
  const [source, setSource] = useState(project.files);
  /** Goes up when the code changes other than by typing, so the editor starts again from it. */
  const [version, setVersion] = useState(0);
  const current = useRef(files);
  /** Edits not saved yet, or null. */
  const latest = useRef<Record<string, string> | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // A newer copy can arrive from the account while the editor is open. Typing wins over it.
  if (project.files !== source) {
    setSource(project.files);
    if (!unsaved && Object.keys(project.files).some((name) => project.files[name] !== files[name])) {
      setFiles(project.files);
      setVersion(version + 1);
    }
  }

  useEffect(() => {
    current.current = files;
  }, [files]);

  const save = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    if (!latest.current) return;
    const saving = latest.current;
    latest.current = null;
    await usePlaygroundStore.getState().updateProject(id, { files: saving });
    if (!latest.current) setUnsaved(false);
  }, [id]);

  const change = useCallback(
    (file: string, value: string) => {
      // The editor also reports its text when it opens. That is not an edit.
      if (value === (current.current[file] ?? '')) return;
      const next = { ...current.current, [file]: value };
      current.current = next;
      latest.current = next;
      setFiles(next);
      setUnsaved(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => void save(), SAVE_AFTER_MS);
    },
    [save]
  );

  const replace = useCallback(
    (file: string, value: string) => {
      change(file, value);
      setVersion((count) => count + 1);
    },
    [change]
  );

  useEffect(() => {
    const leaving = AppState.addEventListener('change', (state) => {
      if (state !== 'active') void save();
    });
    return () => {
      leaving.remove();
      void save().then(() => usePlaygroundStore.getState().syncNow());
    };
  }, [save]);

  return { files, version, unsaved, change, replace, save };
}
