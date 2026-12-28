'use client';

import React, { useRef, useState } from 'react';
import { AlertCircle, Camera, Check, FileUp, Loader2, Plus, Trash2, X } from 'lucide-react';
import { readingText, StudySource } from '@/lib/study';
import { shrinkImage } from '@/lib/shrinkImage';
import type { PendingUpload } from '@/lib/useStudyStudio';

const MB = 1024 * 1024;
const MAX_FILE_MB = 35;
const MAX_TOTAL_MB = 80;
const MAX_PHOTOS = 40;
const DOCUMENTS = '.pdf,.docx,.pptx,.txt,.md';
const isImage = (file: File) => file.type.startsWith('image/') || /\.(jpe?g|png|webp|heic|heif)$/i.test(file.name);

interface Props {
  chosen: StudySource[];
  earlier: StudySource[];
  pending: PendingUpload[];
  limits: string;
  upload: (name: string, buildForm: () => Promise<FormData>) => Promise<void>;
  onDismissPending: (id: string) => void;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
  onReview: (source: StudySource) => void;
  onError: (message: string) => void;
}

export default function NotesPicker({
  chosen, earlier, pending, limits, upload, onDismissPending, onToggle, onRemove, onReview, onError,
}: Props) {
  const documentInput = useRef<HTMLInputElement>(null);
  const photoInput = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [useRange, setUseRange] = useState(false);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const addFiles = (list: FileList | null) => {
    const files = Array.from(list ?? []);
    if (!files.length) return;
    const photos = files.filter(isImage);
    const documents = files.filter((file) => !isImage(file));
    const tooBig = documents.find((file) => file.size > MAX_FILE_MB * MB);
    if (tooBig) return onError(`"${tooBig.name}" is over ${MAX_FILE_MB}MB. Try a smaller file, or split it.`);
    if (photos.length > MAX_PHOTOS) return onError(`Add up to ${MAX_PHOTOS} photos at a time.`);
    if (useRange && from && to && Number(from) > Number(to)) return onError('The first page must come before the last page.');

    // Photos picked together are pages of one set of notes. Each document stands alone.
    if (photos.length) {
      void upload(photos.length === 1 ? photos[0].name : `${photos.length} photos`, async () => {
        const form = new FormData();
        let total = 0;
        for (const photo of photos) {
          const small = await shrinkImage(photo);
          total += small.size;
          form.append('files', small, small.name);
        }
        if (total > MAX_TOTAL_MB * MB) throw { response: { data: { message: `These photos are over ${MAX_TOTAL_MB}MB together. Add fewer at a time.` } } };
        return form;
      });
    }
    for (const file of documents) {
      void upload(file.name, async () => {
        const form = new FormData();
        if (useRange && from) form.append('startPage', from);
        if (useRange && to) form.append('endPage', to);
        form.append('files', file, file.name);
        return form;
      });
    }
  };

  const pick = (input: React.RefObject<HTMLInputElement | null>) => input.current?.click();
  const onPicked = (event: React.ChangeEvent<HTMLInputElement>) => {
    addFiles(event.target.files);
    event.target.value = '';
  };
  const button =
    'flex min-h-14 flex-1 cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-(--line) bg-(--surface-card) px-4 text-sm font-bold text-foreground transition-colors hover:border-(--brand-violet) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-violet)';
  const pageInput =
    'h-11 w-20 rounded-lg border border-(--line) bg-(--surface-card) px-3 text-base text-foreground outline-none focus:border-(--brand-violet)';

  return (
    <section aria-labelledby="notes-heading">
      <h2 id="notes-heading" className="text-base font-bold text-foreground">Your notes</h2>
      <p className="mt-1 mb-3 text-sm text-(--ink-500)">
        Handwritten, typed or both. {limits}
      </p>
      <input ref={documentInput} type="file" multiple hidden accept={DOCUMENTS} onChange={onPicked} />
      <input ref={photoInput} type="file" multiple hidden accept="image/*" onChange={onPicked} />

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          addFiles(event.dataTransfer.files);
        }}
        className={`rounded-2xl border-2 border-dashed p-4 transition-colors ${
          dragging ? 'border-(--brand-violet) bg-(--brand-violet-100)' : 'border-(--line) bg-(--surface-page)'
        }`}
      >
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <button type="button" className={button} onClick={() => pick(documentInput)}>
            <FileUp className="size-5 text-(--brand-violet)" aria-hidden /> PDF, Word or slides
          </button>
          <button type="button" className={button} onClick={() => pick(photoInput)}>
            <Camera className="size-5 text-(--brand-violet)" aria-hidden /> Photos of notes
          </button>
        </div>
        <div className="mt-3 flex min-h-11 flex-wrap items-center gap-x-3 gap-y-2 text-sm text-(--ink-700)">
          <label className="inline-flex cursor-pointer items-center gap-2 font-medium">
            <input
              type="checkbox"
              checked={useRange}
              onChange={(event) => setUseRange(event.target.checked)}
              className="size-4 accent-(--brand-violet)"
            />
            Read only some pages
          </label>
          {useRange && (
            <span className="inline-flex items-center gap-2">
              <input type="number" min={1} inputMode="numeric" aria-label="First page" placeholder="From" value={from} onChange={(e) => setFrom(e.target.value)} className={pageInput} />
              to
              <input type="number" min={1} inputMode="numeric" aria-label="Last page" placeholder="To" value={to} onChange={(e) => setTo(e.target.value)} className={pageInput} />
            </span>
          )}
          {useRange && <span className="basis-full text-(--ink-500)">Set the pages first, then add your file.</span>}
        </div>
      </div>

      {(pending.length > 0 || chosen.length > 0) && (
        <ul className="mt-3 space-y-2" aria-live="polite">
          {pending.map((item) => (
            <Row
              key={item.id}
              title={item.name}
              detail={item.error ?? (item.progress >= 1 ? 'Checking the file…' : `Sending ${Math.round(item.progress * 100)}%`)}
              state={item.error ? 'failed' : 'busy'}
              progress={item.error ? undefined : item.progress}
              actions={item.error && <IconButton label={`Dismiss ${item.name}`} onClick={() => onDismissPending(item.id)} icon={<X className="size-4" />} />}
            />
          ))}
          {chosen.map((source) => (
            <Row
              key={source._id}
              title={source.title}
              detail={readingText(source)}
              state={source.status === 'reading' ? 'busy' : source.status}
              progress={source.status === 'reading' && source.pageCount ? source.pagesDone / source.pageCount : undefined}
              actions={
                <>
                  {source.status === 'ready' && (
                    <button type="button" onClick={() => onReview(source)} className="min-h-11 cursor-pointer px-2 text-sm font-semibold text-(--brand-violet) hover:underline">
                      Check text
                    </button>
                  )}
                  <IconButton
                    label={source.status === 'ready' ? `Do not use ${source.title}` : `Delete ${source.title}`}
                    onClick={() => (source.status === 'ready' ? onToggle(source._id) : onRemove(source._id))}
                    icon={<X className="size-4" />}
                  />
                </>
              }
            />
          ))}
        </ul>
      )}

      {earlier.length > 0 && (
        <details className="mt-3 rounded-xl border border-(--line) bg-(--surface-card)">
          <summary className="flex min-h-11 cursor-pointer items-center px-4 text-sm font-semibold text-(--ink-700)">
            Use notes you added before ({earlier.length})
          </summary>
          <ul className="divide-y divide-(--line) border-t border-(--line)">
            {earlier.map((source) => (
              <li key={source._id} className="flex items-center gap-1 py-1 pr-2 pl-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{source.title}</p>
                  <p className="text-xs text-(--ink-500)">
                    {source.pageCount} page{source.pageCount === 1 ? '' : 's'}, {new Date(source.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
                  </p>
                </div>
                <IconButton
                  label={`Delete ${source.title}`}
                  onClick={() => {
                    if (confirm(`Delete "${source.title}"? Courses and quizzes you made from it will stay.`)) onRemove(source._id);
                  }}
                  icon={<Trash2 className="size-4" />}
                />
                <IconButton label={`Use ${source.title}`} onClick={() => onToggle(source._id)} icon={<Plus className="size-5 text-(--brand-violet)" />} />
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

function IconButton({ label, onClick, icon }: { label: string; onClick: () => void; icon: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-(--ink-500) transition-colors hover:bg-(--surface-sunken) hover:text-foreground"
    >
      {icon}
    </button>
  );
}

function Row({ title, detail, state, progress, actions }: {
  title: string;
  detail: string;
  state: 'busy' | 'ready' | 'failed';
  progress?: number;
  actions?: React.ReactNode;
}) {
  return (
    <li className={`overflow-hidden rounded-xl border bg-(--surface-card) ${state === 'failed' ? 'border-(--danger)/40' : 'border-(--line)'}`}>
      <div className="flex items-center gap-3 py-2 pr-2 pl-4">
        {state === 'busy' && <Loader2 className="size-5 shrink-0 animate-spin text-(--brand-violet)" aria-hidden />}
        {state === 'ready' && <Check className="size-5 shrink-0 text-(--success)" aria-hidden />}
        {state === 'failed' && <AlertCircle className="size-5 shrink-0 text-(--danger)" aria-hidden />}
        <div className="min-w-0 flex-1 py-1">
          <p className="truncate text-sm font-semibold text-foreground">{title}</p>
          <p className={`text-sm ${state === 'failed' ? 'text-(--danger)' : 'text-(--ink-500)'}`}>{detail}</p>
        </div>
        {actions}
      </div>
      {progress !== undefined && (
        <div className="h-1 bg-(--surface-sunken)">
          <div className="h-full bg-(--brand-violet) transition-[width] duration-500" style={{ width: `${Math.max(3, progress * 100)}%` }} />
        </div>
      )}
    </li>
  );
}
