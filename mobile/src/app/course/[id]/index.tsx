import React, { useCallback, useState } from 'react';
import { Share, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { IconShare } from '@tabler/icons-react-native';
import { color } from '@/theme';
import { findNextStep, stepHref } from '@/lib/course-path';
import { loadCourse } from '@/lib/loadCourse';
import { formatKobo } from '@/lib/paystack';
import { useLoad } from '@/lib/useLoad';
import { useAuthStore } from '@/store/auth.store';
import Button from '@/components/app/Button';
import { CourseBanner, courseFacts } from '@/components/app/Course';
import IconButton from '@/components/app/IconButton';
import Progress from '@/components/app/Progress';
import Screen from '@/components/app/Screen';
import { ErrorState, Skeleton } from '@/components/app/States';
import { Body, Heading, Strong, Subheading, Title } from '@/components/app/Text';
import AboutCourse from '@/components/courses/AboutCourse';
import ChapterList, { markOpened } from '@/components/courses/ChapterList';
import { courseLink } from '@/components/courses/MyCourseSheet';
import CoursePaywall from '@/components/payments/CoursePaywall';
import { withCommas } from '@/components/home/WeekBoard';

const BACK = '/(tabs)/courses';
const IOS = process.env.EXPO_OS === 'ios';

export default function CourseScreen() {
  const { id, paywall } = useLocalSearchParams<{ id: string; paywall?: string }>();
  const isAdmin = useAuthStore((state) => state.user?.role === 'admin');
  const [paying, setPaying] = useState(paywall === 'true');
  const { data, failure, reload, refreshing, refresh } = useLoad(useCallback(() => loadCourse(id), [id]));

  if (!data) {
    if (failure !== null && [400, 403, 404].includes(failure)) {
      return (
        <Screen back={BACK} title="This course is not available" lede="It may have been removed, or its owner made it private.">
          <Button onPress={() => router.replace(BACK)}>See the courses</Button>
        </Screen>
      );
    }
    return (
      <Screen back={BACK}>
        {failure !== null ? (
          <ErrorState onRetry={reload} />
        ) : (
          <View accessible accessibilityRole="progressbar" accessibilityLabel="Loading the course" style={styles.loading}>
            <Skeleton style={styles.banner} />
            <Skeleton style={{ height: 40, width: '85%' }} />
            <Skeleton style={{ height: 20, width: '55%' }} />
            <Skeleton style={{ height: 240, marginTop: 20 }} />
          </View>
        )}
      </Screen>
    );
  }

  const { course, chapters, payment } = data;
  const hasAccess = course.isFree || isAdmin || payment?.subscription?.status === 'active' || Boolean(payment?.purchasedCourseIds?.includes(course._id));
  const next = findNextStep(chapters);
  const topics = chapters.flatMap((chapter) => chapter.topics ?? []);
  const done = topics.filter((topic) => topic.isCompleted).length;
  const percent = topics.length ? Math.round((done / topics.length) * 100) : 0;
  const facts = [
    course.category,
    ...courseFacts({ ...course, topicCount: topics.length || course.topicCount }),
    course.registeredUsersCount ? `${withCommas(course.registeredUsersCount)} ${course.registeredUsersCount === 1 ? 'student' : 'students'}` : undefined,
  ].filter(Boolean);

  const go = () => {
    if (!next) return;
    if (next.kind === 'lesson') markOpened(id, next.chapter._id, next.topic);
    router.push(stepHref(id, next));
  };

  return (
    <Screen
      back={BACK}
      onRefresh={refresh}
      refreshing={refreshing}
      actions={
        <IconButton label="Share this course" onPress={() => void Share.share({ message: `${course.title} on SabiLearn: ${courseLink(id)}` }).catch(() => {})}>
          <IconShare size={24} color={color.ink900} />
        </IconButton>
      }
    >
      <CourseBanner course={course} size={40} style={styles.banner} />
      <Title style={styles.title}>{course.title}</Title>
      <Body style={styles.facts}>{facts.join(', ')}</Body>

      {hasAccess && done > 0 ? (
        <View style={styles.progress}>
          <Progress value={percent} label={`${percent}% of lessons done`} />
          <Body>
            {done} of {topics.length} lessons done
          </Body>
        </View>
      ) : null}

      <View style={styles.action}>
        {!hasAccess ? (
          <Button onPress={() => setPaying(true)}>{IOS || !course.price ? 'Get this course' : `Get this course, ${formatKobo(course.price)}`}</Button>
        ) : next ? (
          <>
            <Button onPress={go}>{next.kind === 'test' ? `Take the chapter ${next.chapterNumber} test` : done || next.started ? 'Continue the course' : 'Start the course'}</Button>
            <Body>
              Next: <Strong>{next.kind === 'lesson' ? next.topic.title : `${next.chapter.title} test`}</Strong>
            </Body>
          </>
        ) : topics.length > 0 && done === topics.length ? (
          <Subheading>You finished this course.</Subheading>
        ) : null}
      </View>

      <Heading style={styles.contents}>Contents</Heading>
      {chapters.length ? (
        <ChapterList courseId={id} chapters={chapters} next={next} hasAccess={hasAccess} onLocked={() => setPaying(true)} />
      ) : (
        <Body>The lessons for this course are not ready yet.</Body>
      )}

      <AboutCourse course={course} />

      {!hasAccess ? (
        <CoursePaywall
          course={course}
          open={paying}
          onClose={() => setPaying(false)}
          onUnlocked={() => {
            setPaying(false);
            reload();
          }}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  loading: { gap: 14 },
  banner: { aspectRatio: 16 / 9, borderRadius: 12 },
  title: { marginTop: 20 },
  facts: { marginTop: 8 },
  progress: { gap: 8, marginTop: 20 },
  action: { gap: 12, marginTop: 22 },
  contents: { marginTop: 40, marginBottom: 14 },
});
