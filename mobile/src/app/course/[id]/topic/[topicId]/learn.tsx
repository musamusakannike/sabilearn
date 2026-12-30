import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { courseHref } from '@/lib/course-path';
import { loadAfterLesson, loadLesson, type AfterLesson } from '@/lib/loadLesson';
import type { Topic } from '@/lib/types';
import Button from '@/components/app/Button';
import Screen from '@/components/app/Screen';
import { ErrorState, Skeleton, Working } from '@/components/app/States';
import StepPlayer from '@/components/lesson/StepPlayer';

const WRITING_CHECKS = 8;
const CHECK_EVERY_MS = 4000;

type State = { kind: 'loading' | 'writing' | 'late' } | { kind: 'failed'; status: number } | { kind: 'ready'; topic: Topic };

export default function LessonScreen() {
  const { id, topicId } = useLocalSearchParams<{ id: string; topicId: string }>();
  // Each lesson starts clean when Next lesson changes the address.
  return <Lesson key={topicId} courseId={id} topicId={topicId} />;
}

function Lesson({ courseId, topicId }: { courseId: string; topicId: string }) {
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [after, setAfter] = useState<AfterLesson>({ label: 'Back to the course', href: courseHref(courseId) });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let left = false;
    let timer: ReturnType<typeof setTimeout>;
    // A lesson in a new course can still be being written on the server. Look again until it is there.
    const look = async (checks: number) => {
      try {
        const topic = await loadLesson(courseId, topicId);
        if (left) return;
        if (topic.contents?.length) {
          setState({ kind: 'ready', topic });
          const next = await loadAfterLesson(courseId, topicId);
          if (!left) setAfter(next);
        } else if (checks < WRITING_CHECKS) {
          setState({ kind: 'writing' });
          timer = setTimeout(() => void look(checks + 1), CHECK_EVERY_MS);
        } else {
          setState({ kind: 'late' });
        }
      } catch (reason) {
        if (left) return;
        const status = (reason as { response?: { status?: number } })?.response?.status ?? 0;
        if (status === 403) router.replace({ pathname: '/course/[id]', params: { id: courseId, paywall: 'true' } });
        else setState({ kind: 'failed', status });
      }
    };
    void look(0);
    return () => {
      left = true;
      clearTimeout(timer);
    };
  }, [courseId, topicId, attempt]);

  const retry = useCallback(() => {
    setState({ kind: 'loading' });
    setAttempt((value) => value + 1);
  }, []);
  const close = () => (router.canDismiss() ? router.dismissTo(courseHref(courseId)) : router.replace(courseHref(courseId)));

  if (state.kind === 'ready') {
    return <StepPlayer topic={state.topic} onClose={close} onContinue={() => (after.label === 'Back to the course' ? close() : router.replace(after.href))} continueLabel={after.label} />;
  }

  const toCourse = (
    <Button kind="outline" onPress={close} style={styles.back}>
      Back to the course
    </Button>
  );
  return (
    <Screen back={courseHref(courseId)}>
      {state.kind === 'failed' ? (
        <>
          {state.status === 404 ? (
            <ErrorState title="This lesson does not exist">It may have been removed from the course.</ErrorState>
          ) : (
            <ErrorState title="The lesson did not load" onRetry={retry} />
          )}
          {toCourse}
        </>
      ) : state.kind === 'late' ? (
        <>
          <ErrorState title="This lesson is not ready yet" onRetry={retry}>
            It is still being written. Try again in a few minutes.
          </ErrorState>
          {toCourse}
        </>
      ) : state.kind === 'writing' ? (
        <Working title="This lesson is being written">It opens here by itself when it is ready.</Working>
      ) : (
        <View accessible accessibilityRole="progressbar" accessibilityLabel="Opening your lesson" style={styles.loading}>
          <Skeleton style={{ height: 38, width: '80%' }} />
          <Skeleton style={{ height: 18, marginTop: 14 }} />
          <Skeleton style={{ height: 18, width: '92%' }} />
          <Skeleton style={{ height: 18, width: '60%' }} />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { alignSelf: 'flex-start', marginTop: 20 },
  loading: { gap: 12, paddingTop: 20 },
});
