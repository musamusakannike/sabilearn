import React, { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router, useNavigation } from 'expo-router';
import { IconChevronDown } from '@tabler/icons-react-native';
import { color, TOUCH } from '@/theme';
import * as haptics from '@/lib/haptics';
import {
  applyGoal, DEFAULT_OPTIONS, describeRequest, DIFFICULTIES, EXTRAS, FEEDBACK, GOALS, LANGUAGES, LENGTHS, LEVELS,
  QUESTION_COUNTS, QUESTION_STYLES, quotaText, STRICTNESS, type StudyJob, type StudyKind, type StudyOptions, type StudyQuota, type StudySource, TIME_LIMITS, TONES,
  VISIBILITIES, type Visibility,
} from '@/lib/study';
import { useStudyStudio } from '@/lib/useStudyStudio';
import Button from '@/components/app/Button';
import Choice, { MultiChoice } from '@/components/app/Choice';
import Field from '@/components/app/Field';
import Progress from '@/components/app/Progress';
import { ErrorState, Problem, Working } from '@/components/app/States';
import { Body, Small, Strong, Subheading, TextLink } from '@/components/app/Text';
import NotesPicker from './NotesPicker';
import SourceReview from './SourceReview';

const COUNTS = QUESTION_COUNTS.map((value) => ({ value, label: String(value) }));
const LIMITS = TIME_LIMITS.map((value) => ({ value, label: value ? `${value} min` : 'No limit' }));

/** Turns notes or a topic into a quiz or a course. */
export default function StudyStudio({ kind }: { kind: StudyKind }) {
  const [options, setOptions] = useState<StudyOptions>(DEFAULT_OPTIONS);
  const [about, setAbout] = useState('');
  const [title, setTitle] = useState('');
  const [visibility, setVisibility] = useState<Visibility>('private');
  const [showMore, setShowMore] = useState(false);
  const [reviewing, setReviewing] = useState<StudySource | null>(null);

  const navigation = useNavigation();
  const openResult = useCallback(
    (job: StudyJob) => {
      // This screen stays mounted under others. Never pull the student out of what they opened since;
      // the notification tells them it is ready.
      if (!navigation.isFocused() || !job.resultId) return;
      haptics.success();
      router.push(job.kind === 'course' ? { pathname: '/course/[id]', params: { id: job.resultId } } : { pathname: '/ai-quiz/[id]', params: { id: job.resultId } });
    },
    [navigation]
  );
  const studio = useStudyStudio(openResult);
  const { quota, chosen, job } = studio;

  const set = <K extends keyof StudyOptions>(key: K) => (value: StudyOptions[K]) => setOptions((current) => ({ ...current, [key]: value }));

  const ready = chosen.filter((source) => source.status === 'ready');
  const uploading = studio.pending.some((item) => !item.error);
  const hasNotes = uploading || chosen.some((source) => source.status !== 'failed');
  const stillReading = uploading || chosen.some((source) => source.status === 'reading');
  const pageCount = ready.reduce((sum, source) => sum + source.pageCount, 0);
  const usedUp = quota?.remaining === 0;
  const canStart = !stillReading && !usedUp && (ready.length > 0 || about.trim().length > 0);

  const submit = () => {
    const topic = about.trim();
    void studio.generate({
      kind,
      title: title.trim() || (ready.length ? '' : topic.slice(0, 160)),
      sourceIds: ready.map((source) => source._id),
      options: { ...options, focus: topic },
      visibility: kind === 'course' ? visibility : 'private',
    });
  };

  if (job) {
    return (
      <View>
        <Working title={`Making your ${job.kind}`}>{job.stage || 'Waiting for a free spot'}</Working>
        <Progress value={Math.max(4, job.progress)} label={`Making your ${job.kind}`} />
        <Body style={styles.leave}>You can leave this screen. We will notify you when it is ready.</Body>
      </View>
    );
  }

  const limits = quota ? `Up to ${quota.maxPages} pages${quota.maxScannedPages < quota.maxPages ? `, or ${quota.maxScannedPages} if scanned or handwritten` : ''}.` : '';

  return (
    <View style={styles.form}>
      {quota ? <Allowance quota={quota} /> : null}
      {studio.loadFailed ? <ErrorState title="Your notes did not load" onRetry={() => void studio.reload()} /> : null}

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
      />

      <Field
        label={hasNotes ? 'Focus on one part (optional)' : 'Or type a topic'}
        value={about}
        onChangeText={setAbout}
        maxLength={300}
        placeholder={hasNotes ? 'e.g. Chapter 4, limiting factors' : 'e.g. Photosynthesis for 100 level'}
      />

      <Choice stacked label="What do you need?" items={GOALS} value={options.goal} onChange={(goal) => setOptions((current) => applyGoal(current, goal))} />
      {hasNotes ? <Choice stacked label="How closely should it follow your notes?" items={STRICTNESS} value={options.strictness} onChange={set('strictness')} /> : null}

      {kind === 'course' ? (
        <Choice stacked label="How long?" items={LENGTHS} value={options.length} onChange={set('length')} />
      ) : (
        <>
          <Choice label="How many questions?" items={COUNTS} value={options.questionCount} onChange={set('questionCount')} />
          <Choice label="Time limit" items={LIMITS} value={options.timeLimitMinutes} onChange={set('timeLimitMinutes')} />
          <Choice label="When should answers show?" items={FEEDBACK} value={options.feedback} onChange={set('feedback')} />
        </>
      )}

      <View style={styles.more}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: showMore }}
          aria-expanded={showMore}
          onPress={() => {
            haptics.light();
            setShowMore(!showMore);
          }}
          style={styles.moreHead}
        >
          <Subheading style={styles.fill}>More options</Subheading>
          <View style={showMore && styles.flipped}>
            <IconChevronDown size={24} color={color.ink900} />
          </View>
        </Pressable>
        {showMore ? (
          <View style={styles.moreBody}>
            {kind === 'quiz' ? (
              <>
                <Choice label="Difficulty" items={DIFFICULTIES} value={options.quizDifficulty} onChange={set('quizDifficulty')} />
                <MultiChoice label="Kinds of question" atLeastOne items={QUESTION_STYLES} value={options.questionStyles} onChange={set('questionStyles')} />
              </>
            ) : null}
            <Choice label="How well do you know this already?" items={LEVELS} value={options.level} onChange={set('level')} />
            {kind === 'course' ? (
              <>
                <MultiChoice label="Include in lessons" items={EXTRAS} value={options.extras} onChange={set('extras')} />
                <Choice label="Writing style" items={TONES} value={options.tone} onChange={set('tone')} />
              </>
            ) : null}
            <Choice label="Language" items={LANGUAGES} value={options.language} onChange={set('language')} />
            {kind === 'course' ? <Choice label="Who can see it?" items={VISIBILITIES} value={visibility} onChange={setVisibility} /> : null}
            <Field label="Name it" hint="Leave this empty and we will name it." value={title} onChangeText={setTitle} maxLength={160} />
            <Field label="Anything else we should know?" value={options.instructions} onChangeText={set('instructions')} maxLength={2000} multiline placeholder="e.g. My lecturer likes questions on definitions and dates" />
          </View>
        ) : null}
      </View>

      <View style={styles.finish}>
        <Body tone="strong">
          <Strong>You will get: </Strong>
          {describeRequest(kind, options, pageCount)}
        </Body>
        <Problem>{studio.error}</Problem>
        <Button disabled={!canStart} busy={studio.starting && 'Starting'} onPress={submit}>
          {stillReading ? 'Reading your notes' : kind === 'course' ? 'Make my course' : 'Make my quiz'}
        </Button>
        {!canStart && !stillReading && !usedUp ? <Small>Add notes or type a topic to start.</Small> : null}
      </View>

      {reviewing ? <SourceReview source={reviewing} onClose={() => setReviewing(null)} /> : null}
    </View>
  );
}

function Allowance({ quota }: { quota: StudyQuota }) {
  const usedUp = quota.remaining === 0;
  return (
    <View>
      <Body tone={usedUp ? 'danger' : 'strong'}>{usedUp ? `You have used all ${quota.dailyLimit}${quota.isSubscribed ? ' for today' : ' free ones this month'}.` : `${quotaText(quota)}.`}</Body>
      {!quota.isSubscribed ? (
        <TextLink onPress={() => router.push('/subscribe')} style={styles.link}>
          Get 5 every day
        </TextLink>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 30 },
  leave: { marginTop: 14 },
  link: { minHeight: TOUCH, paddingTop: 12 },
  fill: { flex: 1 },
  more: { borderTopWidth: 1, borderBottomWidth: 1, borderColor: color.line },
  moreHead: { minHeight: 60, flexDirection: 'row', alignItems: 'center' },
  flipped: { transform: [{ rotate: '180deg' }] },
  moreBody: { gap: 26, paddingTop: 6, paddingBottom: 28 },
  finish: { gap: 14 },
});
