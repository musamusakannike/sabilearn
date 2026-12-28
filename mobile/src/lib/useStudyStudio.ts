import { useCallback, useEffect, useRef, useState } from 'react';
import { errorText, studyApi, StudyJob, StudyQuota, StudySource } from './study';

/** A file being sent, before the server has given it an id. */
export interface PendingUpload {
  id: string;
  name: string;
  progress: number;
  error?: string;
}

const POLL_MS = 1500;
let nextId = 0;

/** Uploads, reading progress and generation progress for the Study Studio. */
export function useStudyStudio(onFinished: (job: StudyJob) => void) {
  const [quota, setQuota] = useState<StudyQuota | null>(null);
  const [sources, setSources] = useState<StudySource[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [pending, setPending] = useState<PendingUpload[]>([]);
  const [job, setJob] = useState<StudyJob | null>(null);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const finished = useRef(onFinished);
  useEffect(() => {
    finished.current = onFinished;
  }, [onFinished]);

  const refreshQuota = useCallback(() => studyApi.quota().then(setQuota).catch(() => {}), []);

  const load = useCallback(async () => {
    try {
      const [nextQuota, list, active] = await Promise.all([studyApi.quota(), studyApi.sources(), studyApi.activeJobs()]);
      setQuota(nextQuota);
      setSources(list);
      // Files still being read were probably added for what comes next.
      setSelected((current) => [...new Set([...current, ...list.filter((s) => s.status === 'reading').map((s) => s._id)])]);
      if (active[0]) setJob((current) => current ?? active[0]);
      setLoadFailed(false);
    } catch {
      setLoadFailed(true);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const isReading = sources.some((s) => s.status === 'reading');
  useEffect(() => {
    if (!isReading) return;
    const timer = setInterval(() => {
      studyApi.sources().then(setSources).catch(() => {});
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [isReading]);

  const jobId = job && (job.status === 'queued' || job.status === 'running') ? job._id : null;
  useEffect(() => {
    if (!jobId) return;
    let stopped = false;
    const timer = setInterval(() => {
      studyApi
        .job(jobId)
        .then((next) => {
          if (stopped) return;
          if (next.status === 'completed') {
            stopped = true;
            setJob(null);
            void refreshQuota();
            finished.current(next);
          } else if (next.status === 'failed') {
            stopped = true;
            setJob(null);
            setError(next.error || 'Something went wrong. Please try again.');
            void refreshQuota();
          } else {
            setJob(next);
          }
        })
        .catch(() => {});
    }, POLL_MS);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [jobId, refreshQuota]);

  const upload = useCallback(async (name: string, buildForm: () => Promise<FormData>) => {
    const id = `upload-${nextId++}`;
    setError(null);
    setPending((list) => [...list, { id, name, progress: 0 }]);
    try {
      const source = await studyApi.upload(await buildForm(), (progress) =>
        setPending((list) => list.map((p) => (p.id === id ? { ...p, progress } : p)))
      );
      setSources((list) => [source, ...list]);
      setSelected((list) => [...list, source._id]);
      setPending((list) => list.filter((p) => p.id !== id));
    } catch (err) {
      setPending((list) => list.map((p) => (p.id === id ? { ...p, error: errorText(err) } : p)));
    }
  }, []);

  const dismissPending = useCallback((id: string) => setPending((list) => list.filter((p) => p.id !== id)), []);

  const toggleSource = useCallback(
    (id: string) => setSelected((list) => (list.includes(id) ? list.filter((s) => s !== id) : [...list, id])),
    []
  );

  const removeSource = useCallback(async (id: string) => {
    try {
      await studyApi.removeSource(id);
      setSources((list) => list.filter((s) => s._id !== id));
      setSelected((list) => list.filter((s) => s !== id));
    } catch (err) {
      setError(errorText(err));
    }
  }, []);

  const generate = useCallback(
    async (body: Parameters<typeof studyApi.generate>[0]) => {
      setError(null);
      setStarting(true);
      try {
        setJob(await studyApi.generate(body));
      } catch (err) {
        setError(errorText(err));
        void refreshQuota();
      } finally {
        setStarting(false);
      }
    },
    [refreshQuota]
  );

  const chosen = sources.filter((s) => selected.includes(s._id));
  return {
    quota,
    /** Uploads picked for the next generation. */
    chosen,
    /** Earlier uploads that can be used again. */
    earlier: sources.filter((s) => !selected.includes(s._id) && s.status === 'ready'),
    pending,
    job,
    starting,
    error,
    loadFailed,
    reload: load,
    setError,
    upload,
    dismissPending,
    toggleSource,
    removeSource,
    generate,
  };
}
