'use client';

import React, { useCallback, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, ChevronDown, Loader2 } from 'lucide-react';
import Button from '@/components/ui/Button';
import NotesPicker from './NotesPicker';
import SourceReview from './SourceReview';
import { CardChoice, PillChoice, PillMulti } from './OptionFields';
import { useStudyStudio } from '@/lib/useStudyStudio';
import {
  applyGoal, DEFAULT_OPTIONS, describeRequest, DIFFICULTIES, EXTRAS, FEEDBACK, GOALS, LANGUAGES, LENGTHS, LEVELS,
  QUESTION_COUNTS, QUESTION_STYLES, quotaText, STRICTNESS, StudyJob, StudyKind, StudyOptions, StudySource, TIME_LIMITS, TONES,
  VISIBILITIES, Visibility,
} from '@/lib/study';

const field =
  'w-full rounded-xl border border-(--line) bg-(--surface-card) px-4 py-3 text-base text-foreground placeholder-(--ink-500) outline-none transition-colors focus:border-(--brand-violet)';

export default function StudyStudio({ kind }: { kind: StudyKind }) {
  const router = useRouter();
  const [options, setOptions] = useState<StudyOptions>(DEFAULT_OPTIONS);
  const [about, setAbout] = useState('');
  const [title, setTitle] = useState('');
  const [visibility, setVisibility] = useState<Visibility>('private');
  const [reviewing, setReviewing] = useState<StudySource | null>(null);

  const openResult = useCallback(
    (job: StudyJob) => router.push(job.kind === 'course' ? `/dashboard/courses/${job.resultId}` : `/dashboard/ai/quiz/${job.resultId}`),
    [router]
  );
  const studio = useStudyStudio(openResult);
  const { quota, chosen, job } = studio;

  const set = <K extends keyof StudyOptions>(key: K) => (value: StudyOptions[K]) => setOptions((o) => ({ ...o, [key]: value }));

  const ready = chosen.filter((s) => s.status === 'ready');
  const hasNotes = chosen.some((s) => s.status !== 'failed') || studio.pending.some((p) => !p.error);
  const stillReading = chosen.some((s) => s.status === 'reading') || studio.pending.some((p) => !p.error);
  const pageCount = ready.reduce((sum, s) => sum + s.pageCount, 0);
  const usedUp = quota?.remaining === 0;
  const canStart = !stillReading && !usedUp && (ready.length > 0 || about.trim().length > 0);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!canStart || studio.starting) return;
    const topic = about.trim();
    void studio.generate({
      kind,
      title: title.trim() || (ready.length ? '' : topic.slice(0, 160)),
      sourceIds: ready.map((s) => s._id),
      options: { ...options, focus: topic },
      visibility: kind === 'course' ? visibility : 'private',
    });
  };

  if (job) return <Progress job={job} />;

  const limits = quota
    ? `Up to ${quota.maxPages} pages${quota.maxScannedPages < quota.maxPages ? `, or ${quota.maxScannedPages} if scanned or handwritten` : ''}.`
    : '';

  return (
    <form onSubmit={submit} className="space-y-8">
      {quota && <Allowance quota={quota} />}
      {studio.loadFailed && (
        <p className="flex flex-wrap items-center gap-2 text-sm text-(--ink-700)">
          We could not load your notes.
          <button type="button" onClick={() => void studio.reload()} className="min-h-11 cursor-pointer font-semibold text-(--brand-violet) underline">Try again</button>
        </p>
      )}

      <NotesPicker
        chosen={chosen}
        earlier={studio.earlier}
        pending={studio.pending}
        limits={limits}
        upload={studio.upload}
        onDismissPending={studio.dismissPending}
        onToggle={studio.toggleSource}
        onRemove={studio.removeSource}
        onReview={setReviewing}
        onError={studio.setError}
      />

      <label className="block">
        <span className="mb-2 block text-base font-bold text-foreground">
          {hasNotes ? 'Focus on one part (optional)' : 'Or type a topic'}
        </span>
        <input
          value={about}
          maxLength={300}
          onChange={(event) => setAbout(event.target.value)}
          placeholder={hasNotes ? 'e.g. Chapter 4, limiting factors' : 'e.g. Photosynthesis for 100 level Biology'}
          className={field}
        />
      </label>

      <CardChoice label="What do you need?" choices={GOALS} value={options.goal} onChange={(goal) => setOptions((o) => applyGoal(o, goal))} />

      {hasNotes && (
        <CardChoice label="How closely should it follow your notes?" columns={3} choices={STRICTNESS} value={options.strictness} onChange={set('strictness')} />
      )}

      {kind === 'course' ? (
        <CardChoice label="How long?" columns={3} choices={LENGTHS} value={options.length} onChange={set('length')} />
      ) : (
        <div className="space-y-5">
          <PillChoice label="How many questions?" choices={QUESTION_COUNTS.map((n) => ({ value: n, label: String(n) }))} value={options.questionCount} onChange={set('questionCount')} />
          <PillChoice label="Time limit" choices={TIME_LIMITS.map((n) => ({ value: n, label: n ? `${n} min` : 'No limit' }))} value={options.timeLimitMinutes} onChange={set('timeLimitMinutes')} />
          <PillChoice label="When should answers show?" choices={FEEDBACK} value={options.feedback} onChange={set('feedback')} />
        </div>
      )}

      <details className="group rounded-2xl border border-(--line) bg-(--surface-card)">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between px-5 text-sm font-bold text-foreground [&::-webkit-details-marker]:hidden">
          More options
          <ChevronDown className="size-5 text-(--ink-500) transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <div className="space-y-6 border-t border-(--line) p-5">
          {kind === 'quiz' && (
            <>
              <PillChoice label="Difficulty" choices={DIFFICULTIES} value={options.quizDifficulty} onChange={set('quizDifficulty')} />
              <PillMulti label="Kinds of question" atLeastOne choices={QUESTION_STYLES} value={options.questionStyles} onChange={set('questionStyles')} />
            </>
          )}
          <PillChoice label="How well do you know this already?" choices={LEVELS} value={options.level} onChange={set('level')} />
          {kind === 'course' && (
            <>
              <PillMulti label="Include in lessons" choices={EXTRAS} value={options.extras} onChange={set('extras')} />
              <PillChoice label="Writing style" choices={TONES} value={options.tone} onChange={set('tone')} />
            </>
          )}
          <PillChoice label="Language" choices={LANGUAGES} value={options.language} onChange={set('language')} />
          {kind === 'course' && <PillChoice label="Who can see it?" choices={VISIBILITIES} value={visibility} onChange={setVisibility} />}
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-foreground">Name it</span>
            <input value={title} maxLength={160} onChange={(e) => setTitle(e.target.value)} placeholder="Leave empty and we will name it" className={field} />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-foreground">Anything else we should know?</span>
            <textarea
              value={options.instructions}
              maxLength={2000}
              rows={3}
              onChange={(e) => set('instructions')(e.target.value)}
              placeholder="e.g. My lecturer likes questions on definitions and dates"
              className={field}
            />
          </label>
        </div>
      </details>

      <div className="space-y-4 rounded-2xl bg-(--brand-violet-100) p-5">
        <p className="text-sm leading-relaxed text-foreground">
          <strong>You will get:</strong> {describeRequest(kind, options, pageCount)}
        </p>
        {studio.error && (
          <p role="alert" className="flex items-start gap-2 rounded-xl bg-(--surface-card) p-3 text-sm text-(--danger)">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden /> {studio.error}
          </p>
        )}
        <Button type="submit" variant="ai" size="lg" fullWidth disabled={!canStart || studio.starting}>
          {studio.starting ? 'Starting…' : stillReading ? 'Reading your notes…' : kind === 'course' ? 'Make my course' : 'Make my quiz'}
        </Button>
        {!canStart && !stillReading && !usedUp && <p className="text-center text-sm text-(--ink-700)">Add notes or type a topic to start.</p>}
      </div>

      {reviewing && <SourceReview source={reviewing} onClose={() => setReviewing(null)} />}
    </form>
  );
}

function Allowance({ quota }: { quota: NonNullable<ReturnType<typeof useStudyStudio>['quota']> }) {
  const usedUp = quota.remaining === 0;
  return (
    <div className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-xl border px-4 py-2 text-sm ${usedUp ? 'border-(--warning)/40 bg-(--warning-100)' : 'border-(--line) bg-(--surface-card)'}`}>
      <span className="font-medium text-foreground">
        {usedUp ? `You have used all ${quota.dailyLimit}${quota.isSubscribed ? ' for today' : ' free ones this month'}` : quotaText(quota)}
      </span>
      {!quota.isSubscribed && (
        <Link href="/dashboard/subscribe" className="inline-flex min-h-11 items-center font-semibold text-(--brand-violet) hover:underline">
          Get 5 every day
        </Link>
      )}
    </div>
  );
}

function Progress({ job }: { job: StudyJob }) {
  return (
    <div className="rounded-2xl border border-(--line) bg-(--surface-card) p-6 sm:p-8" role="status">
      <div className="flex items-center gap-3">
        <Loader2 className="size-6 shrink-0 animate-spin text-(--brand-violet)" aria-hidden />
        <h2 className="text-lg font-bold text-foreground">Making your {job.kind}</h2>
      </div>
      <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-(--surface-sunken)">
        <div className="h-full rounded-full bg-(--brand-violet) transition-[width] duration-700" style={{ width: `${Math.max(4, job.progress)}%` }} />
      </div>
      <p className="mt-3 text-sm font-medium text-(--ink-700)">{job.stage || 'Waiting for a free spot'}…</p>
      <p className="mt-1 text-sm text-(--ink-500)">You can leave this page. We will notify you when it is ready.</p>
    </div>
  );
}
