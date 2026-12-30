import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { courseHref, plainTitle } from '@/lib/course-path';
import { loadTest, type LoadedTest } from '@/lib/loadTest';
import Button from '@/components/app/Button';
import Screen from '@/components/app/Screen';
import { EmptyState, ErrorState, Working } from '@/components/app/States';
import ChapterTest from '@/components/lesson/ChapterTest';

export default function ChapterTestScreen() {
  const { id, chapterId } = useLocalSearchParams<{ id: string; chapterId: string }>();
  // Loaded once, not on every visit: a reload would reshuffle the answers under the student's finger.
  const [test, setTest] = useState<LoadedTest | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let left = false;
    loadTest(id, chapterId).then(
      (loaded) => !left && setTest(loaded),
      () => !left && setFailed(true)
    );
    return () => {
      left = true;
    };
  }, [id, chapterId, attempt]);

  const retry = useCallback(() => {
    setFailed(false);
    setAttempt((value) => value + 1);
  }, []);
  const close = () => (router.canDismiss() ? router.dismissTo(courseHref(id)) : router.replace(courseHref(id)));

  if (test?.exercise) {
    return <ChapterTest exercise={test.exercise} courseId={id} chapterId={chapterId} title={`Chapter test: ${plainTitle(test.title)}`} saved={test.saved} onClose={close} />;
  }
  return (
    <Screen back={courseHref(id)}>
      {failed ? (
        <ErrorState title="The test did not load" onRetry={retry} />
      ) : test ? (
        <EmptyState title="This chapter has no test yet">There are no questions for it.</EmptyState>
      ) : (
        <Working title="Getting your test ready">The first time a chapter test opens, its questions may still need to be written. That can take a minute.</Working>
      )}
      {failed || test ? (
        <Button kind="outline" onPress={close} style={styles.back}>
          Back to the course
        </Button>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({ back: { alignSelf: 'flex-start', marginTop: 20 } });
