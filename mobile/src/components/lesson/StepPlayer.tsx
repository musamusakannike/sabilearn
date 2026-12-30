import React, { useMemo, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconChevronLeft } from '@tabler/icons-react-native';
import { color, font, GUTTER, TOUCH } from '@/theme';
import * as haptics from '@/lib/haptics';
import { splitHeading, stepAsText } from '@/lib/lesson-step';
import { speakMath } from '@/lib/tex';
import type { Topic } from '@/lib/types';
import Button from '@/components/app/Button';
import Celebrate from '@/components/app/Celebrate';
import FocusFrame from '@/components/app/FocusFrame';
import { LizardReading } from '@/components/app/Lizard';
import Screen from '@/components/app/Screen';
import { EmptyState } from '@/components/app/States';
import { Body, Strong, TextLink, Title } from '@/components/app/Text';
import RichText from '@/components/rich/RichText';
import ExerciseRunner from './ExerciseRunner';
import InfoStepBlock from './InfoStepBlock';
import InLessonAiTutor from './InLessonAiTutor';
import QuizStep, { type QuizState } from './QuizStep';
import { useLesson } from './useLesson';

interface StepPlayerProps {
  topic: Topic;
  onClose: () => void;
  onContinue: () => void;
  /** Says what Continue opens after the last step. */
  continueLabel: string;
}

export default function StepPlayer({ topic, onClose, onContinue, continueLabel }: StepPlayerProps) {
  const lesson = useLesson(topic);
  const { step, index, total, finished } = lesson;
  const [answer, setAnswer] = useState<{ index: number; picked: number | null; checked: boolean }>({ index: -1, picked: null, checked: false });
  const current = answer.index === index ? answer : { index, picked: null, checked: false };
  const { heading: title, step: body } = useMemo(() => (step ? splitHeading(step, topic.title) : { heading: topic.title, step }), [step, topic.title]);

  if (total === 0) {
    return (
      <Screen>
        <EmptyState title="This lesson has no content yet" action={<Button onPress={onClose}>Back to the course</Button>}>
          It is listed in the course, but nothing has been written for it.
        </EmptyState>
      </Screen>
    );
  }
  if (finished) return <Finished topic={topic} lesson={lesson} onClose={onClose} onContinue={onContinue} continueLabel={continueLabel} />;
  // Wait for the saved position, so a returning student never sees step 1 flash past.
  if (!lesson.ready) return <View accessible accessibilityRole="progressbar" accessibilityLabel="Opening your lesson" style={styles.blank} />;

  const quiz = step.type === 'quiz' ? step.quiz : undefined;
  // On a question already answered once, Continue stays available until the student picks again.
  const needsCheck = Boolean(quiz) && !current.checked && (!lesson.canContinue || current.picked !== null);

  const check = () => {
    if (!quiz || current.picked === null) return;
    if (quiz.options[current.picked]?.isCorrect) haptics.success();
    else haptics.error();
    setAnswer({ ...current, checked: true });
    lesson.markAnswered();
  };

  const report = () =>
    void Linking.openURL(
      `mailto:info@sabilearn.online?subject=${encodeURIComponent(`Problem in lesson: ${topic.title}`)}&body=${encodeURIComponent(
        `Lesson: ${topic.title}\nStep: ${index + 1} of ${total}\nLesson ID: ${topic._id}\n\nWhat is wrong:\n`
      )}`
    ).catch(() => {});

  const state: QuizState | null = quiz ? { options: quiz.options, picked: current.picked, checked: current.checked } : null;

  return (
    <FocusFrame
      title={speakMath(topic.title)}
      step={index + 1}
      total={total}
      onClose={onClose}
      closeLabel="Back to the course"
      scrollKey={index}
      tools={<InLessonAiTutor key={index} topicTitle={topic.title} stepTitle={title} stepContent={stepAsText(step, topic.description || '')} />}
      footer={
        <>
          {index > 0 ? (
            <Button kind="outline" label="Previous step" icon={<IconChevronLeft size={24} color={color.ink900} />} onPress={lesson.previous} style={styles.previous} />
          ) : null}
          {needsCheck ? (
            <Button kind="ink" disabled={current.picked === null} onPress={check} style={styles.next}>
              Check answer
            </Button>
          ) : (
            <Button onPress={lesson.next} style={styles.next}>
              {lesson.isLastStep ? 'Finish lesson' : 'Continue'}
            </Button>
          )}
        </>
      }
    >
      {quiz && state ? (
        <QuizStep key={step._id || index} quiz={quiz} state={state} onPick={(picked) => setAnswer({ index, picked, checked: false })} />
      ) : (
        <View style={styles.step}>
          <RichText text={title} size={29} lineHeight={1.2} bold heading style={styles.title} />
          {step.type === 'exercise' && step.exercise ? (
            <ExerciseRunner key={step._id || index} exercise={step.exercise} />
          ) : (
            <InfoStepBlock key={step._id || index} content={body} label={title} />
          )}
        </View>
      )}
      <TextLink onPress={report} style={styles.report}>
        Report a problem with this step
      </TextLink>
    </FocusFrame>
  );
}

function Finished({ topic, lesson, onClose, onContinue, continueLabel }: StepPlayerProps & { lesson: ReturnType<typeof useLesson> }) {
  const insets = useSafeAreaInsets();
  const { saveState, courseComplete, earnedXp } = lesson;
  const failed = saveState === 'failed';
  return (
    <View style={[styles.blank, styles.finished, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20 }]}>
      <View style={styles.finishedInside}>
        <LizardReading width={220} />
        <Title style={styles.finishedTitle}>{courseComplete ? 'You finished the course' : 'Lesson finished'}</Title>
        <View style={styles.lesson}>
          <RichText text={courseComplete ? `Every lesson is done, ending with ${topic.title}.` : topic.title} size={17} color={color.ink700} />
        </View>
        <View accessibilityLiveRegion="polite" style={styles.saved}>
          {saveState === 'saving' ? <Body>Saving your progress</Body> : null}
          {saveState === 'saved' ? <Strong>{earnedXp > 0 ? `${earnedXp} XP earned. Progress saved.` : 'Progress saved.'}</Strong> : null}
          {saveState === 'kept' ? <Strong>Saved on this device. It goes to your account when you are back online.</Strong> : null}
          {failed ? <Strong tone="danger">Your progress was not saved. Check your connection and try again.</Strong> : null}
        </View>
        <View style={styles.after}>
          {failed ? (
            <Button onPress={() => void lesson.retrySave()}>Save again</Button>
          ) : (
            <Button busy={saveState === 'saving' && 'Saving'} onPress={courseComplete ? onClose : onContinue}>
              {courseComplete ? 'Back to the course' : continueLabel}
            </Button>
          )}
          {failed || (!courseComplete && continueLabel !== 'Back to the course') ? (
            <Button kind="outline" onPress={onClose}>
              Course contents
            </Button>
          ) : null}
        </View>
      </View>
      {courseComplete ? <Celebrate /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  blank: { flex: 1, backgroundColor: color.page },
  step: { gap: 20 },
  title: { fontFamily: font.headline },
  previous: { width: 56, paddingHorizontal: 0 },
  next: { flex: 1 },
  report: { marginTop: 48, minHeight: TOUCH, paddingTop: 12 },
  finished: { justifyContent: 'center', paddingHorizontal: GUTTER },
  finishedInside: { width: '100%', maxWidth: 480, alignSelf: 'center' },
  finishedTitle: { marginTop: 20 },
  lesson: { marginTop: 8 },
  saved: { marginTop: 18, minHeight: 28 },
  after: { marginTop: 22, gap: 12 },
});
