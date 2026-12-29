'use client';

import React, { useCallback, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import TextField from '@/components/form/TextField';
import Progress from '@/components/app/Progress';
import { Working } from '@/components/app/States';
import NotesPicker from './NotesPicker';
import SourceReview from './SourceReview';
import { ListChoice, ShortChoice, ShortMulti } from './OptionFields';
import { useStudyStudio } from '@/lib/useStudyStudio';
import {
  applyGoal, DEFAULT_OPTIONS, describeRequest, DIFFICULTIES, EXTRAS, FEEDBACK, GOALS, LANGUAGES, LENGTHS, LEVELS,
  QUESTION_COUNTS, QUESTION_STYLES, quotaText, STRICTNESS, StudyJob, StudyKind, StudyOptions, StudySource, TIME_LIMITS, TONES,
  VISIBILITIES, Visibility,
} from '@/lib/study';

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

  if (job) return <Making job={job} />;

  const limits = quota
    ? `Up to ${quota.maxPages} pages${quota.maxScannedPages < quota.maxPages ? `, or ${quota.maxScannedPages} if scanned or handwritten` : ''}.`
    : '';

  return (
    <form onSubmit={submit} className="grid grid-cols-1 gap-10">
      {quota && <Allowance quota={quota} />}
      {studio.loadFailed && (
        <p role="alert" className="flex flex-wrap items-center gap-x-3 text-(--ink-900)">
          Your notes did not load.
          <button type="button" onClick={() => void studio.reload()} className="text-link min-h-11">Try again</button>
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

      <TextField
        label={hasNotes ? 'Focus on one part (optional)' : 'Or type a topic'}
        name="about"
        value={about}
        maxLength={300}
        onChange={(event) => setAbout(event.target.value)}
        placeholder={hasNotes ? 'e.g. Chapter 4, limiting factors' : 'e.g. Photosynthesis for 100 level Biology'}
      />

      <ListChoice label="What do you need?" choices={GOALS} value={options.goal} onChange={(goal) => setOptions((o) => applyGoal(o, goal))} />

      {hasNotes && (
        <ListChoice label="How closely should it follow your notes?" choices={STRICTNESS} value={options.strictness} onChange={set('strictness')} />
      )}

      {kind === 'course' ? (
        <ListChoice label="How long?" choices={LENGTHS} value={options.length} onChange={set('length')} />
      ) : (
        <div className="grid gap-8">
          <ShortChoice label="How many questions?" choices={QUESTION_COUNTS.map((n) => ({ value: n, label: String(n) }))} value={options.questionCount} onChange={set('questionCount')} />
          <ShortChoice label="Time limit" choices={TIME_LIMITS.map((n) => ({ value: n, label: n ? `${n} min` : 'No limit' }))} value={options.timeLimitMinutes} onChange={set('timeLimitMinutes')} />
          <ShortChoice label="When should answers show?" choices={FEEDBACK} value={options.feedback} onChange={set('feedback')} />
        </div>
      )}

      <details className="group border-y">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between font-headline text-xl font-bold text-(--ink-900) [&::-webkit-details-marker]:hidden">
          More options
          <ChevronDown className="size-6 transition-transform duration-150 group-open:rotate-180" aria-hidden />
        </summary>
        <div className="grid gap-8 pt-3 pb-8">
          {kind === 'quiz' && (
            <>
              <ShortChoice label="Difficulty" choices={DIFFICULTIES} value={options.quizDifficulty} onChange={set('quizDifficulty')} />
              <ShortMulti label="Kinds of question" atLeastOne choices={QUESTION_STYLES} value={options.questionStyles} onChange={set('questionStyles')} />
            </>
          )}
          <ShortChoice label="How well do you know this already?" choices={LEVELS} value={options.level} onChange={set('level')} />
          {kind === 'course' && (
            <>
              <ShortMulti label="Include in lessons" choices={EXTRAS} value={options.extras} onChange={set('extras')} />
              <ShortChoice label="Writing style" choices={TONES} value={options.tone} onChange={set('tone')} />
            </>
          )}
          <ShortChoice label="Language" choices={LANGUAGES} value={options.language} onChange={set('language')} />
          {kind === 'course' && <ShortChoice label="Who can see it?" choices={VISIBILITIES} value={visibility} onChange={setVisibility} />}
          <TextField label="Name it" name="title" value={title} maxLength={160} onChange={(e) => setTitle(e.target.value)} hint="Leave this empty and we will name it." />
          <div>
            <label htmlFor="instructions" className="mb-2 block font-semibold text-(--ink-900)">Anything else we should know?</label>
            <textarea
              id="instructions"
              value={options.instructions}
              maxLength={2000}
              rows={3}
              onChange={(e) => set('instructions')(e.target.value)}
              placeholder="e.g. My lecturer likes questions on definitions and dates"
              className="field"
            />
          </div>
        </div>
      </details>

      <div>
        <p className="text-lg text-(--ink-900)">
          <strong className="font-semibold">You will get:</strong> {describeRequest(kind, options, pageCount)}
        </p>
        {studio.error && (
          <p role="alert" className="mt-4 font-semibold text-(--danger-text)">{studio.error}</p>
        )}
        <button type="submit" disabled={!canStart || studio.starting} className="btn btn-gold mt-5 w-full sm:w-auto sm:min-w-60">
          {studio.starting ? 'Starting' : stillReading ? 'Reading your notes' : kind === 'course' ? 'Make my course' : 'Make my quiz'}
        </button>
        {!canStart && !stillReading && !usedUp && <p className="mt-3">Add notes or type a topic to start.</p>}
      </div>

      {reviewing && <SourceReview source={reviewing} onClose={() => setReviewing(null)} />}
    </form>
  );
}

function Allowance({ quota }: { quota: NonNullable<ReturnType<typeof useStudyStudio>['quota']> }) {
  const usedUp = quota.remaining === 0;
  return (
    <p className="flex flex-wrap items-center gap-x-4 border-b text-(--ink-900)">
      <span className={`py-2.5 ${usedUp ? 'font-semibold text-(--danger-text)' : ''}`}>
        {usedUp ? `You have used all ${quota.dailyLimit}${quota.isSubscribed ? ' for today' : ' free ones this month'}` : quotaText(quota)}
      </span>
      {!quota.isSubscribed && (
        <Link href="/dashboard/subscribe" className="text-link inline-flex min-h-11 items-center">
          Get 5 every day
        </Link>
      )}
    </p>
  );
}

function Making({ job }: { job: StudyJob }) {
  return (
    <Working title={`Making your ${job.kind}`}>
      <Progress value={Math.max(4, job.progress)} label={`Making your ${job.kind}`} className="mt-1 mb-3 w-full sm:w-80" />
      <p>{job.stage || 'Waiting for a free spot'}</p>
      <p className="mt-1">You can leave this page. We will notify you when it is ready.</p>
    </Working>
  );
}
