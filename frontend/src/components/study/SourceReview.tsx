'use client';

import React, { useEffect, useState } from 'react';
import Dialog from '@/components/ui/Dialog';
import Button from '@/components/ui/Button';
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

  const pages = detail?.pages ?? [];
  const page = pages.find((p) => p.number === number);
  const changed = !!page && draft !== page.text;
  const toCheck = pages.filter((p) => p.quality !== 'good').length;

  const leave = (then: () => void) => {
    if (!changed || confirm('Leave without saving your changes to this page?')) then();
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
    <Dialog open title={source.title} onClose={() => leave(onClose)} maxWidth="760px">
      {!detail ? (
        <p className="py-10 text-center text-sm">{message ?? 'Opening your notes…'}</p>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-(--ink-500)">
            {toCheck
              ? `${toCheck} page${toCheck === 1 ? ' has' : 's have'} words we were not sure about, marked [unclear]. Fix them for better results.`
              : 'This is what we read. Correct anything that looks wrong.'}
          </p>
          <div className="flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label="Pages">
            {pages.map((p) => (
              <button
                key={p.number}
                type="button"
                onClick={() => open(p.number)}
                aria-current={p.number === number}
                aria-label={`Page ${p.number}${p.quality === 'good' ? '' : ', needs checking'}`}
                className={`relative h-11 min-w-11 shrink-0 cursor-pointer rounded-lg border px-2 text-sm font-semibold ${
                  p.number === number
                    ? 'border-(--brand-violet) bg-(--brand-violet) text-white'
                    : 'border-(--line) bg-(--surface-card) text-(--ink-700) hover:border-(--ink-300)'
                }`}
              >
                {p.number}
                {p.quality !== 'good' && <span className="absolute top-1 right-1 size-2 rounded-full bg-(--warning)" />}
              </button>
            ))}
          </div>
          {page && (
            <>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-foreground">
                  Page {page.number}, {KIND[page.kind].toLowerCase()}
                </span>
                <textarea
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  rows={13}
                  placeholder="Nothing was found on this page. You can type it here."
                  className="w-full resize-y rounded-xl border border-(--line) bg-(--surface-page) p-4 text-base leading-relaxed text-foreground outline-none focus:border-(--brand-violet)"
                />
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <Button type="button" size="sm" variant="ai" disabled={!changed || saving} onClick={save}>
                  {saving ? 'Saving…' : 'Save page'}
                </Button>
                {detail.files.map((file, index) =>
                  file.available ? (
                    <Button key={index} type="button" size="sm" variant="ghost" onClick={() => openOriginal(index)}>
                      {detail.files.length === 1 ? 'See the original' : `Original ${index + 1}`}
                    </Button>
                  ) : null
                )}
                <span role="status" className="text-sm text-(--ink-500)">{message}</span>
              </div>
            </>
          )}
        </div>
      )}
    </Dialog>
  );
}
