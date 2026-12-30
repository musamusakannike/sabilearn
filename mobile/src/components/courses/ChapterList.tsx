import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { IconCheck, IconChevronDown, IconLock } from '@tabler/icons-react-native';
import { color, font, radius, TOUCH } from '@/theme';
import * as haptics from '@/lib/haptics';
import { hasTest, lessonHref, plainTitle, testHref, topicsDone, type NextStep } from '@/lib/course-path';
import type { Chapter, Topic } from '@/lib/types';
import { useProgressStore } from '@/store/progress.store';
import { Body, Small, Strong, Subheading, Title } from '@/components/app/Text';

/** Remembers which lesson was opened. Skipped for the current lesson, because saving again would send the student back to step 1. */
export function markOpened(courseId: string, chapterId: string, topic: Topic) {
  if (topic.inProgress) return;
  void useProgressStore.getState().savePosition({ courseId, chapterId, topicId: topic._id, contentIndex: 0 });
}

interface ChapterListProps {
  courseId: string;
  chapters: Chapter[];
  next: NextStep | null;
  hasAccess: boolean;
  onLocked: () => void;
}

/** The course as a contents page. The chapter to continue starts open. */
export default function ChapterList({ courseId, chapters, next, hasAccess, onLocked }: ChapterListProps) {
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const startOpen = next?.chapter._id ?? chapters[0]?._id;

  return (
    <View style={styles.list}>
      {chapters.map((chapter, index) => {
        const open = toggled[chapter._id] ?? chapter._id === startOpen;
        const topics = chapter.topics ?? [];
        const done = topics.filter((topic) => topic.isCompleted).length;
        const locked = chapter.status === 'locked';
        const complete = chapter.status === 'completed';
        const state = !topics.length
          ? 'No lessons yet'
          : complete
            ? 'Finished'
            : locked && hasAccess
              ? `Opens after chapter ${index}`
              : done
                ? `${done} of ${topics.length} lessons done`
                : `${topics.length} ${topics.length === 1 ? 'lesson' : 'lessons'}${hasTest(chapter) ? ' and a test' : ''}`;
        return (
          <View key={chapter._id} style={styles.chapter}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: open }}
              aria-expanded={open}
              accessibilityLabel={`Chapter ${index + 1}, ${plainTitle(chapter.title)}. ${state}`}
              onPress={() => {
                haptics.selection();
                setToggled({ ...toggled, [chapter._id]: !open });
              }}
              style={({ pressed }) => [styles.head, pressed && styles.pressed]}
            >
              <Title role="none" aria-level={undefined} style={styles.number}>
                {index + 1}
              </Title>
              <View style={styles.words}>
                <Subheading>{plainTitle(chapter.title)}</Subheading>
                <View style={styles.state}>
                  {complete ? <IconCheck size={17} strokeWidth={3} color={color.ink900} /> : locked && hasAccess ? <IconLock size={16} color={color.ink700} /> : null}
                  <Body style={styles.stateText}>{state}</Body>
                </View>
              </View>
              <View style={open && styles.flipped}>
                <IconChevronDown size={22} color={color.ink900} />
              </View>
            </Pressable>
            {open ? (
              <View style={styles.inside}>
                {chapter.description ? <Body style={styles.about}>{chapter.description}</Body> : null}
                {topics.map((topic) => (
                  <Step
                    key={topic._id}
                    title={topic.title}
                    xp={topic.xp || 50}
                    done={Boolean(topic.isCompleted)}
                    current={next?.kind === 'lesson' && next.topic._id === topic._id}
                    locked={!topic.isUnlocked}
                    lockedNote="Finish the lesson before it first"
                    onOpen={() => {
                      markOpened(courseId, chapter._id, topic);
                      router.push(lessonHref(courseId, topic._id));
                    }}
                    onPaywall={hasAccess ? undefined : onLocked}
                  />
                ))}
                {hasTest(chapter) ? (
                  <Step
                    title="Chapter test"
                    note={`${chapter.exercise!.questions.length} questions`}
                    xp={chapter.exercise!.questions.reduce((sum, question) => sum + (question.xp || 20), 0)}
                    done={Boolean(chapter.isAssessmentPassed)}
                    current={next?.kind === 'test' && next.chapter._id === chapter._id}
                    locked={locked}
                    lockedNote={`Opens after chapter ${index}`}
                    advice={!locked && !topicsDone(chapter) && !chapter.isAssessmentPassed ? 'Best after the lessons' : undefined}
                    onOpen={() => router.push(testHref(courseId, chapter._id))}
                    onPaywall={hasAccess ? undefined : onLocked}
                  />
                ) : null}
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

interface StepProps {
  title: string;
  note?: string;
  advice?: string;
  xp: number;
  done: boolean;
  current: boolean;
  locked: boolean;
  lockedNote: string;
  onOpen: () => void;
  onPaywall?: () => void;
}

function Step({ title, note, advice, xp, done, current, locked, lockedNote, onOpen, onPaywall }: StepProps) {
  const waiting = locked && !onPaywall;
  const detail = [note, waiting ? lockedNote : advice].filter(Boolean).join('. ');
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: waiting, selected: current }}
      accessibilityLabel={[title, done && 'done', current && 'next', onPaywall && 'paid', detail, `${xp} XP`].filter(Boolean).join(', ')}
      disabled={waiting}
      onPress={() => {
        haptics.light();
        (onPaywall ?? onOpen)();
      }}
      style={({ pressed }) => [styles.step, pressed && styles.pressed, current && styles.current]}
    >
      <View style={[styles.dot, done ? styles.dotDone : current ? styles.dotCurrent : styles.dotOpen]}>
        {done ? <IconCheck size={15} strokeWidth={3.5} color={color.white} /> : locked || onPaywall ? <IconLock size={14} color={current ? color.white : color.ink700} /> : null}
      </View>
      <View style={styles.words}>
        <Strong style={[styles.stepTitle, current && styles.currentTitle, waiting && styles.waiting]}>{title}</Strong>
        {detail ? <Small>{detail}</Small> : null}
      </View>
      <Small>{xp} XP</Small>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  list: { borderTopWidth: 2, borderTopColor: color.ink900 },
  chapter: { borderBottomWidth: 1, borderBottomColor: color.line },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 18 },
  pressed: { backgroundColor: color.sunken },
  number: { minWidth: 30, alignSelf: 'flex-start', fontSize: 28, lineHeight: 30 },
  words: { flex: 1, minWidth: 0 },
  state: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  stateText: { flexShrink: 1 },
  flipped: { transform: [{ rotate: '180deg' }] },
  inside: { paddingBottom: 18, marginHorizontal: -8 },
  about: { marginHorizontal: 8, marginBottom: 12 },
  step: { minHeight: TOUCH + 4, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 8, paddingVertical: 10, borderRadius: radius.control },
  current: { backgroundColor: color.violetSoft },
  stepTitle: { fontFamily: font.medium },
  currentTitle: { fontFamily: font.semibold },
  waiting: { color: color.ink700 },
  dot: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  dotDone: { backgroundColor: color.ink900 },
  dotCurrent: { backgroundColor: color.violet },
  dotOpen: { borderWidth: 1.5, borderColor: color.ink500 },
});
