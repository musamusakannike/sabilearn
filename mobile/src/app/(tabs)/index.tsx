import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { IconBell } from '@tabler/icons-react-native';
import { color } from '@/theme';
import { loadHome, type HomeData } from '@/lib/loadHome';
import { useLoad } from '@/lib/useLoad';
import type { Topic } from '@/lib/types';
import { useAuthStore } from '@/store/auth.store';
import { useProgressStore } from '@/store/progress.store';
import { CourseRow } from '@/components/app/Course';
import IconButton from '@/components/app/IconButton';
import Row, { List } from '@/components/app/Row';
import Screen from '@/components/app/Screen';
import { ErrorState, Skeleton } from '@/components/app/States';
import { Body, Heading, TextLink } from '@/components/app/Text';
import { FirstDay, NextUp } from '@/components/home/NextUp';
import WeekBoard from '@/components/home/WeekBoard';

const greeting = (hour: number) => (hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening');

export default function HomeScreen() {
  const { user, fetchMe } = useAuthStore();
  const fetchDashboard = useProgressStore((state) => state.fetchDashboard);
  const { data, failure, reload, refreshing, refresh } = useLoad(loadHome);

  // Not shown here. It keeps the copy on this phone up to date, for lessons without a connection.
  useEffect(() => {
    void fetchDashboard();
    void fetchMe();
  }, [fetchDashboard, fetchMe]);

  const firstName = user?.firstName?.trim() || user?.name?.split(' ')[0];
  return (
    <Screen
      inTabs
      title={`${greeting(new Date().getHours())}${firstName ? `, ${firstName}` : ''}`}
      onRefresh={refresh}
      refreshing={refreshing}
      actions={
        <IconButton label={data?.unread ? 'Notifications, some unread' : 'Notifications'} onPress={() => router.push('/notifications')} style={styles.bell}>
          <IconBell size={26} color={color.ink900} />
          {data?.unread ? <View style={styles.dot} /> : null}
        </IconButton>
      }
    >
      {data ? (
        <Today data={data} myId={user?._id || user?.id} />
      ) : failure !== null ? (
        <ErrorState onRetry={reload} />
      ) : (
        <View accessible accessibilityRole="progressbar" accessibilityLabel="Loading your lessons" style={styles.loading}>
          <Skeleton style={styles.panel} />
          <Skeleton style={styles.block} />
        </View>
      )}
    </Screen>
  );
}

function Today({ data, myId }: { data: HomeData; myId?: string }) {
  const [lead, ...others] = data.started;
  return (
    <View style={styles.sections}>
      {lead ? <NextUp course={lead.course} percent={lead.percentCompleted ?? 0} step={data.step} /> : <FirstDay />}

      {!lead && data.suggestions.length > 0 ? (
        <View>
          <Heading>{data.saved ? 'Works without a connection' : 'Good places to start'}</Heading>
          <View style={styles.list}>
            {data.suggestions.map((course) => (
              <CourseRow key={course._id} course={course} detail={course.category} />
            ))}
          </View>
        </View>
      ) : null}

      <View>
        <Heading>Use your notes</Heading>
        <Body style={styles.lede}>For the topic your lecturer set that is not in any course.</Body>
        <List>
          <Row title="Make a quiz" detail="Upload slides or photos of your notes and practise with questions from them." onPress={() => router.push('/(tabs)/ai-quiz')} />
          <Row title="Make a course" detail="Turn a long handout into chapters, lessons and tests." onPress={() => router.push('/generate-course')} />
          <Row title="Summarise notes" detail="Paste a long passage and get the main points." onPress={() => router.push('/summarise')} />
          <Row title="Ask a question" detail="Get an explanation, based on your own notes if you add them." onPress={() => router.push('/ask')} />
        </List>
      </View>

      {others.length > 0 ? (
        <View>
          <Heading>Also in progress</Heading>
          <View style={styles.list}>
            {others.map((item) => {
              const last = typeof item.lastTopic === 'object' ? (item.lastTopic as Topic | null)?.title : undefined;
              return <CourseRow key={item._id} course={item.course} percent={item.percentCompleted ?? 0} detail={last ? `Last opened: ${last}` : undefined} />;
            })}
          </View>
          {data.total > data.started.length ? (
            <Body style={styles.lede}>
              You have {data.total} unfinished courses. <TextLink onPress={() => router.push('/(tabs)/courses')}>See the courses</TextLink>
            </Body>
          ) : null}
        </View>
      ) : null}

      {data.people.length > 0 ? <WeekBoard people={data.people} myId={myId} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bell: { marginTop: -6, marginRight: -10 },
  dot: { position: 'absolute', top: 9, right: 10, width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: color.page, backgroundColor: color.violet },
  loading: { gap: 24 },
  panel: { height: 280, borderRadius: 12 },
  block: { height: 200 },
  sections: { gap: 44 },
  list: { marginTop: 12, borderTopWidth: 1, borderTopColor: color.line },
  lede: { marginTop: 6, marginBottom: 14 },
});
