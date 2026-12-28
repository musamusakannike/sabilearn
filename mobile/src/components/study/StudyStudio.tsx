import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useNavigation } from 'expo-router';
import { IconChevronDown } from '@tabler/icons-react-native';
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
import { fontFamilies, fontSizes, spacing } from '@/theme';
import { AI, BORDER, FAINT, INK, MUTED } from '@/theme/brand';
import * as haptics from '@/lib/haptics';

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
      if (!navigation.isFocused()) return;
      haptics.success();
      router.push((job.kind === 'course' ? `/course/${job.resultId}` : `/ai-quiz/${job.resultId}`) as any);
    },
    [navigation]
  );
  const studio = useStudyStudio(openResult);
  const { quota, chosen, job } = studio;

  const set = <K extends keyof StudyOptions>(key: K) => (value: StudyOptions[K]) => setOptions((o) => ({ ...o, [key]: value }));

  const ready = chosen.filter((s) => s.status === 'ready');
  const uploading = studio.pending.some((p) => !p.error);
  const hasNotes = uploading || chosen.some((s) => s.status !== 'failed');
  const stillReading = uploading || chosen.some((s) => s.status === 'reading');
  const pageCount = ready.reduce((sum, s) => sum + s.pageCount, 0);
  const usedUp = quota?.remaining === 0;
  const canStart = !stillReading && !usedUp && (ready.length > 0 || about.trim().length > 0);

  const submit = () => {
    const topic = about.trim();
    void studio.generate({
      kind,
      title: title.trim() || (ready.length ? '' : topic.slice(0, 160)),
      sourceIds: ready.map((s) => s._id),
      options: { ...options, focus: topic },
      visibility: kind === 'course' ? visibility : 'private',
    });
  };

  if (job) {
    return (
      <View style={styles.panel} accessibilityLiveRegion="polite">
        <View style={styles.progressHead}>
          <ActivityIndicator color={AI} />
          <Text style={styles.heading}>Making your {job.kind}</Text>
        </View>
        <View style={styles.track}><View style={[styles.bar, { width: `${Math.max(4, job.progress)}%` }]} /></View>
        <Text style={styles.body}>{job.stage || 'Waiting for a free spot'}…</Text>
        <Text style={styles.hint}>You can leave this screen. We will notify you when it is ready.</Text>
      </View>
    );
  }

  const limits = quota
    ? `Up to ${quota.maxPages} pages${quota.maxScannedPages < quota.maxPages ? `, or ${quota.maxScannedPages} if scanned or handwritten` : ''}.`
    : '';

  return (
    <View style={styles.wrap}>
      {quota && (
        <View style={[styles.quota, usedUp && styles.quotaUsed]}>
          <Text style={[styles.body, styles.flex]}>
            {usedUp ? `You have used all ${quota.dailyLimit}${quota.isSubscribed ? ' for today' : ' free ones this month'}` : quotaText(quota)}
          </Text>
          {!quota.isSubscribed && (
            <Pressable accessibilityRole="button" onPress={() => router.push('/subscribe' as any)} style={styles.linkButton}>
              <Text style={styles.link}>Get 5 every day</Text>
            </Pressable>
          )}
        </View>
      )}
      {studio.loadFailed && (
        <View style={styles.quota}>
          <Text style={[styles.body, styles.flex]}>We could not load your notes.</Text>
          <Pressable accessibilityRole="button" onPress={() => void studio.reload()} style={styles.linkButton}><Text style={styles.link}>Try again</Text></Pressable>
        </View>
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
      />

      <Field
        label={hasNotes ? 'Focus on one part (optional)' : 'Or type a topic'}
        value={about}
        onChange={setAbout}
        maxLength={300}
        placeholder={hasNotes ? 'e.g. Chapter 4, limiting factors' : 'e.g. Photosynthesis for 100 level Biology'}
      />

      <CardChoice label="What do you need?" choices={GOALS} value={options.goal} onChange={(goal) => setOptions((o) => applyGoal(o, goal))} />
      {hasNotes && <CardChoice label="How closely should it follow your notes?" choices={STRICTNESS} value={options.strictness} onChange={set('strictness')} />}

      {kind === 'course' ? (
        <PillChoice label="How long?" choices={LENGTHS.map((l) => ({ value: l.value, label: `${l.label}, ${l.hint}` }))} value={options.length} onChange={set('length')} />
      ) : (
        <>
          <PillChoice label="How many questions?" choices={QUESTION_COUNTS.map((n) => ({ value: n, label: String(n) }))} value={options.questionCount} onChange={set('questionCount')} />
          <PillChoice label="Time limit" choices={TIME_LIMITS.map((n) => ({ value: n, label: n ? `${n} min` : 'No limit' }))} value={options.timeLimitMinutes} onChange={set('timeLimitMinutes')} />
          <PillChoice label="When should answers show?" choices={FEEDBACK} value={options.feedback} onChange={set('feedback')} />
        </>
      )}

      <View style={styles.more}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: showMore }}
          onPress={() => {
            haptics.light();
            setShowMore((v) => !v);
          }}
          style={styles.moreHead}
        >
          <Text style={[styles.label, styles.flex]}>More options</Text>
          <View style={showMore && styles.flipped}><IconChevronDown size={20} color={MUTED} /></View>
        </Pressable>
        {showMore && (
          <View style={styles.moreBody}>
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
            <Field label="Name it" value={title} onChange={setTitle} maxLength={160} placeholder="Leave empty and we will name it" />
            <Field
              label="Anything else we should know?"
              value={options.instructions}
              onChange={set('instructions')}
              maxLength={2000}
              multiline
              placeholder="e.g. My lecturer likes questions on definitions and dates"
            />
          </View>
        )}
      </View>

      <View style={styles.summary}>
        <Text style={styles.body}><Text style={styles.bold}>You will get: </Text>{describeRequest(kind, options, pageCount)}</Text>
        {studio.error ? <Text accessibilityRole="alert" style={styles.error}>{studio.error}</Text> : null}
        <Button fullWidth variant="ai" size="lg" disabled={!canStart} loading={studio.starting} onPress={submit}>
          {stillReading ? 'Reading your notes…' : kind === 'course' ? 'Make my course' : 'Make my quiz'}
        </Button>
        {!canStart && !stillReading && !usedUp ? <Text style={[styles.hint, styles.centred]}>Add notes or type a topic to start.</Text> : null}
      </View>

      {reviewing && <SourceReview source={reviewing} onClose={() => setReviewing(null)} />}
    </View>
  );
}

function Field({ label, value, onChange, placeholder, maxLength, multiline }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  maxLength: number;
  multiline?: boolean;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChange}
        maxLength={maxLength}
        multiline={multiline}
        placeholder={placeholder}
        placeholderTextColor={FAINT}
        style={[styles.input, multiline && styles.inputTall]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xl },
  flex: { flex: 1 },
  centred: { textAlign: 'center' },
  heading: { fontSize: fontSizes.md, fontFamily: fontFamilies.sansBold, color: INK },
  label: { fontSize: fontSizes.sm, fontFamily: fontFamilies.sansSemiBold, color: INK },
  body: { fontSize: fontSizes.sm, lineHeight: 21, fontFamily: fontFamilies.sansMedium, color: INK },
  bold: { fontFamily: fontFamilies.sansBold },
  hint: { fontSize: fontSizes.sm, lineHeight: 20, fontFamily: fontFamilies.sans, color: MUTED },
  error: { fontSize: fontSizes.sm, lineHeight: 20, fontFamily: fontFamilies.sansMedium, color: '#C93A3F' },
  link: { fontSize: fontSizes.sm, fontFamily: fontFamilies.sansSemiBold, color: AI },
  linkButton: { minHeight: 44, justifyContent: 'center' },
  quota: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 48, paddingHorizontal: spacing.base, borderRadius: 14, borderWidth: 1.5, borderColor: BORDER, backgroundColor: '#FFFFFF' },
  quotaUsed: { backgroundColor: '#FEF3C7', borderColor: '#F5D78A' },
  field: { gap: spacing.sm },
  input: { minHeight: 52, borderRadius: 14, borderWidth: 1.5, borderColor: BORDER, backgroundColor: '#FFFFFF', paddingHorizontal: spacing.base, paddingVertical: spacing.md, fontSize: fontSizes.base, fontFamily: fontFamilies.sans, color: INK },
  inputTall: { minHeight: 96, textAlignVertical: 'top' },
  more: { borderRadius: 16, borderWidth: 1.5, borderColor: BORDER, backgroundColor: '#FFFFFF' },
  moreHead: { flexDirection: 'row', alignItems: 'center', minHeight: 56, paddingHorizontal: spacing.base },
  moreBody: { gap: spacing.lg, padding: spacing.base, borderTopWidth: 1, borderTopColor: BORDER },
  flipped: { transform: [{ rotate: '180deg' }] },
  summary: { gap: spacing.md, padding: spacing.base, borderRadius: 18, backgroundColor: '#EFEDFD' },
  panel: { gap: spacing.md, padding: spacing.xl, borderRadius: 18, borderWidth: 1.5, borderColor: BORDER, backgroundColor: '#FFFFFF' },
  progressHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  track: { height: 10, borderRadius: 5, backgroundColor: '#F0F0F5', overflow: 'hidden' },
  bar: { height: 10, borderRadius: 5, backgroundColor: AI },
});
