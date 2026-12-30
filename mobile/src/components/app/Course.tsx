import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { color, font, radius } from '@/theme';
import * as haptics from '@/lib/haptics';
import { courseHref } from '@/lib/course-path';
import { formatKobo } from '@/lib/paystack';
import type { Course } from '@/lib/types';
import GridPaper from './GridPaper';
import Progress from './Progress';
import { Price, Small, Strong, Subheading } from './Text';

/** The course picture, or its code or first letter when there is none or it does not load. */
export function CourseBanner({ course, style, size = 22 }: { course: Pick<Partial<Course>, 'banner' | 'title' | 'academicMeta'>; style?: StyleProp<ViewStyle>; size?: number }) {
  const [failed, setFailed] = useState(false);
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants" style={[styles.banner, style]}>
      {course.banner && !failed ? (
        <Image source={{ uri: course.banner }} contentFit="cover" onError={() => setFailed(true)} style={StyleSheet.absoluteFill} />
      ) : (
        <>
          <GridPaper step={22} />
          <Text allowFontScaling={false} style={[styles.code, { fontSize: size }]}>
            {course.academicMeta?.courseCode || course.title?.charAt(0)}
          </Text>
        </>
      )}
    </View>
  );
}

const LEVELS: Record<string, string> = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };

/** Only facts the server sent. Nothing is filled in when a value is missing. */
export function courseFacts(course: Partial<Course>): string[] {
  const meta = course.academicMeta;
  return [
    meta?.courseCode,
    meta?.level && meta.level !== 'postgraduate' ? meta.level.replace('L', ' level') : undefined,
    course.topicCount ? `${course.topicCount} ${course.topicCount === 1 ? 'lesson' : 'lessons'}` : undefined,
    !meta?.level && course.difficulty ? LEVELS[course.difficulty] : undefined,
  ].filter((fact): fact is string => Boolean(fact));
}

const open = (course: Course) => {
  haptics.light();
  router.push(courseHref(course._id));
};

/** A course to pick, in the catalogue. */
export function CourseCard({ course, percent }: { course: Course; percent?: number }) {
  const facts = [course.category, ...courseFacts(course)].filter(Boolean).join(', ');
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={`${course.title}. ${facts}`} onPress={() => open(course)} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <CourseBanner course={course} size={34} style={styles.cardBanner} />
      <Subheading numberOfLines={2}>{course.title}</Subheading>
      <Small>{facts}</Small>
      {!course.isFree && course.price > 0 ? <Price>{formatKobo(course.price)}</Price> : null}
      {percent ? <Percent title={course.title} value={percent} /> : null}
    </Pressable>
  );
}

/** A course in a list, with how far the student has got when they have started it. */
export function CourseRow({ course, detail, percent, children }: { course: Course; detail?: string; percent?: number; children?: React.ReactNode }) {
  return (
    <View style={styles.row}>
      <Pressable accessibilityRole="link" onPress={() => open(course)} style={({ pressed }) => [styles.rowMain, pressed && styles.pressed]}>
        <CourseBanner course={course} style={styles.rowBanner} />
        <View style={styles.words}>
          <Strong numberOfLines={2}>{course.title}</Strong>
          {detail ? <Small numberOfLines={2}>{detail}</Small> : null}
          {percent !== undefined ? <Percent title={course.title} value={percent} /> : null}
        </View>
      </Pressable>
      {children}
    </View>
  );
}

const Percent = ({ title, value }: { title: string; value: number }) => (
  <View style={styles.percent}>
    <Progress value={value} label={`${title}: ${Math.round(value)}% done`} style={styles.fill} />
    <Small tone="strong" style={styles.number}>
      {Math.round(value)}%
    </Small>
  </View>
);

const styles = StyleSheet.create({
  fill: { flex: 1 },
  banner: { overflow: 'hidden', alignItems: 'center', justifyContent: 'center', borderRadius: radius.panel, backgroundColor: color.violet },
  code: { fontFamily: font.headlineHeavy, color: color.white, textAlign: 'center', letterSpacing: -0.5 },
  card: { gap: 4 },
  cardBanner: { aspectRatio: 16 / 9, marginBottom: 8 },
  pressed: { opacity: 0.75 },
  row: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: color.line },
  rowMain: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14 },
  rowBanner: { width: 88, height: 62 },
  words: { flex: 1, minWidth: 0, gap: 2 },
  percent: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 },
  number: { fontFamily: font.semibold, minWidth: 38, textAlign: 'right' },
});
