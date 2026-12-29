'use client';

import React, { useEffect, useState } from 'react';
import Dialog, { useConfirm } from '@/components/app/Dialog';
import { errorText, studyApi, StudyPage, StudySource, StudySourceDetail } from '@/lib/study';

const KIND: Record<StudyPage['kind'], string> = {
  typed: 'Typed',
  scanned: 'Scanned',
  handwritten: 'Handwritten',
  mixed: 'Typed and handwritten',
  blank: 'Blank',
};

/** Shows what was read from the notes, and lets the student correct it. */
export default function SourceReview({ source, onClose }: { source: StudySource; onClose: () => void }) {
  const [detail, setDetail] = useState<StudySourceDetail | null>(null);
  const [number, setNumber] = useState(0);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    studyApi
      .source(source._id, true)
      .then((data) => {
        if (!active) return;
        const first = data.pages?.find((page) => page.quality !== 'good') ?? data.pages?.[0];
        setDetail(data);
        setNumber(first?.number ?? 0);
        setDraft(first?.text ?? '');
      })
      .catch((err) => active && setMessage(errorText(err)));
    return () => {
      active = false;
    };
  }, [source._id]);

  const [confirm, confirmDialog] = useConfirm();

  const pages = detail?.pages ?? [];
  const page = pages.find((p) => p.number === number);
  const changed = !!page && draft !== page.text;
  const toCheck = pages.filter((p) => p.quality !== 'good').length;

  const leave = async (then: () => void) => {
    const go = !changed || (await confirm({ title: 'Leave without saving?', body: `Your changes to page ${number} will be lost.`, confirmLabel: 'Leave', cancelLabel: 'Keep editing', danger: true }));
    if (go) then();
  };
  const open = (next: number) =>
    leave(() => {
      setNumber(next);
      setDraft(pages.find((p) => p.number === next)?.text ?? '');
      setMessage(null);
    });

  const save = async () => {
    if (!page) return;
    setSaving(true);
    try {
      await studyApi.savePage(source._id, page.number, draft);
      setDetail((d) => d && { ...d, pages: d.pages?.map((p) => (p.number === page.number ? { ...p, text: draft, quality: 'good' } : p)) });
      setMessage(`Page ${page.number} saved.`);
    } catch (err) {
      setMessage(errorText(err));
    } finally {
      setSaving(false);
    }
  };

  const openOriginal = async (index: number) => {
    // Opened before the download, or the browser would block it as a pop-up.
    const tab = window.open('', '_blank');
    try {
      const url = URL.createObjectURL(await studyApi.original(source._id, index));
      if (tab) tab.location.href = url;
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err) {
      tab?.close();
      setMessage(errorText(err));
    }
  };

  return (
    <>
      <Dialog
        open
        wide
        title={source.title}
        onClose={() => void leave(onClose)}
        description={
          detail
            ? toCheck
              ? `${toCheck} page${toCheck === 1 ? ' has' : 's have'} words we were not sure about, marked [unclear]. Fix them for better results.`
              : 'This is what we read. Correct anything that looks wrong.'
            : undefined
        }
        footer={
          page && (
            <button type="button" disabled={!changed || saving} onClick={save} className="btn btn-gold">
              {saving ? 'Saving' : 'Save page'}
            </button>
          )
        }
      >
        {!detail ? (
          <p role="status">{message ?? 'Opening your notes'}</p>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            <div data-scroll className="flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label="Pages">
              {pages.map((p) => (
                <button
                  key={p.number}
                  type="button"
                  onClick={() => void open(p.number)}
                  aria-current={p.number === number}
                  aria-label={`Page ${p.number}${p.quality === 'good' ? '' : ', needs checking'}`}
                  className={`h-11 min-w-11 shrink-0 rounded border-[1.5px] px-2 font-semibold ${
                    p.number === number ? 'bg-(--brand-violet) text-white [--rule:var(--brand-violet)]' : 'text-(--ink-900) [--rule:var(--ink-500)]'
                  }`}
                >
                  {p.number}
                  {p.quality !== 'good' && '?'}
                </button>
              ))}
            </div>
            {page && (
              <>
                <div>
                  <label htmlFor="page-text" className="mb-2 block font-semibold text-(--ink-900)">
                    Page {page.number}, {KIND[page.kind].toLowerCase()}
                  </label>
                  <textarea id="page-text" value={draft} onChange={(event) => setDraft(event.target.value)} rows={12} placeholder="Nothing was found on this page. You can type it here." className="field" />
                </div>
                <div className="flex flex-wrap items-center gap-x-5">
                  {detail.files.map((file, index) =>
                    file.available ? (
                      <button key={index} type="button" onClick={() => openOriginal(index)} className="text-link min-h-11">
                        {detail.files.length === 1 ? 'See the original' : `Original ${index + 1}`}
                      </button>
                    ) : null
                  )}
                  <span role="status">{message}</span>
                </div>
              </>
            )}
          </div>
        )}
      </Dialog>
      {confirmDialog}
    </>
  );
}
