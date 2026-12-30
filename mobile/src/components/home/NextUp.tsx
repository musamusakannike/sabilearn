import React from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { color, font, radius, TOUCH } from '@/theme';
import { courseHref, plainTitle, stepHref, type NextStep } from '@/lib/course-path';
import type { Course } from '@/lib/types';
import { useProgressStore } from '@/store/progress.store';
import Button from '@/components/app/Button';
import GridPaper from '@/components/app/GridPaper';
import { LizardReading } from '@/components/app/Lizard';
import Progress from '@/components/app/Progress';
import { Body, Heading, Strong, TextLink } from '@/components/app/Text';

/** The one thing to do next, named exactly. */
export function NextUp({ course, percent, step }: { course: Course; percent: number; step: NextStep | null }) {
  const savePosition = useProgressStore((state) => state.savePosition);
  const isTest = step?.kind === 'test';
  const place = step ? (isTest ? `Chapter ${step.chapterNumber} test` : `Chapter ${step.chapterNumber}, ${plainTitle(step.chapter.title)}`) : course.category;
  const title = step ? (isTest ? plainTitle(step.chapter.title) : step.topic.title) : course.title;
  const label = !step ? 'Open the course' : isTest ? 'Take the test' : step.started ? 'Continue lesson' : 'Start lesson';
  const done = Math.round(percent);

  const go = () => {
    if (step?.kind === 'lesson' && !step.started) void savePosition({ courseId: course._id, chapterId: step.chapter._id, topicId: step.topic._id, contentIndex: 0 });
    router.push(step ? stepHref(course._id, step) : courseHref(course._id));
  };

  return (
    <View style={styles.panel}>
      <GridPaper />
      {place ? <Body tone="white">{place}</Body> : null}
      <Heading tone="white" style={styles.title}>
        {title}
      </Heading>
      <Button onPress={go} style={styles.button}>
        {label}
      </Button>
      <View style={styles.progress}>
        <Progress onViolet value={done} label={`${course.title}: ${done}% done`} style={styles.fill} />
        <Strong tone="white">{done}%</Strong>
      </View>
      {step ? (
        <TextLink tone="white" onPress={() => router.push(courseHref(course._id))} style={styles.course}>
          {course.title}
        </TextLink>
      ) : null}
    </View>
  );
}

/** For a student who has not opened a course yet. */
export function FirstDay() {
  const pick = (track: 'academic' | 'tech') => router.push({ pathname: '/(tabs)/courses', params: { track } });
  return (
    <View style={styles.panel}>
      <GridPaper />
      <Heading tone="white" style={styles.title}>
        What are you studying first?
      </Heading>
      <Body tone="white" style={styles.lede}>
        Pick a course for your classes, or one that teaches you a tech skill. You can do both.
      </Body>
      <View style={styles.pair}>
        <Button onPress={() => pick('academic')}>School courses</Button>
        <Button kind="onViolet" onPress={() => pick('tech')}>
          Tech courses
        </Button>
      </View>
      <LizardReading width={170} body={color.ink900} style={styles.lizard} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  panel: { overflow: 'hidden', borderRadius: radius.panel, backgroundColor: color.violet, padding: 20 },
  title: { fontFamily: font.headlineHeavy, fontSize: 28, lineHeight: 32, letterSpacing: -0.7, marginTop: 6 },
  lede: { marginTop: 8 },
  button: { marginTop: 28 },
  progress: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 20 },
  course: { minHeight: TOUCH, paddingVertical: 12, marginBottom: -12 },
  pair: { gap: 10, marginTop: 22 },
  lizard: { alignSelf: 'flex-end', marginTop: 16, marginBottom: -36 },
});
