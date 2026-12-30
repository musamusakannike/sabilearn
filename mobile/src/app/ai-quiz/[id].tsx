import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { aiApi } from '@/lib/api';
import type { AiHistoryItem, AiQuizQuestion } from '@/lib/types';
import Button from '@/components/app/Button';
import Screen, { goBack } from '@/components/app/Screen';
import { ErrorState, Skeleton } from '@/components/app/States';
import Quiz from '@/components/study/Quiz';

const ALL_QUIZZES = '/(tabs)/ai-quiz?show=yours' as const;

function readQuestions(result: unknown): AiQuizQuestion[] {
  if (Array.isArray(result)) return result;
  if (typeof result !== 'string') return [];
  try {
    const parsed = JSON.parse(result.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim());
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function QuizScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [data, setData] = useState<{ quiz: AiHistoryItem; questions: AiQuizQuestion[] } | null>(null);
  const [failure, setFailure] = useState<number | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let left = false;
    aiApi.getHistoryById(id).then(
      (res) => {
        const quiz: AiHistoryItem = res.data.data;
        if (!left) setData({ quiz, questions: readQuestions(quiz?.result) });
      },
      (reason) => !left && setFailure(reason?.response?.status ?? 0)
    );
    return () => {
      left = true;
    };
  }, [id, attempt]);

  const retry = useCallback(() => {
    setFailure(null);
    setAttempt((value) => value + 1);
  }, []);
  const close = () => (router.canGoBack() ? router.back() : router.replace(ALL_QUIZZES));

  if (data?.questions.length) return <Quiz key={id} quiz={data.quiz} questions={data.questions} onClose={close} />;

  const missing = failure === 404 || failure === 400 || Boolean(data);
  return (
    <Screen back={ALL_QUIZZES}>
      {failure === null && !data ? (
        <View accessible accessibilityRole="progressbar" accessibilityLabel="Opening your quiz" style={styles.loading}>
          <Skeleton style={{ height: 34, width: '80%', marginBottom: 12 }} />
          <Skeleton style={{ height: 58 }} />
          <Skeleton style={{ height: 58 }} />
          <Skeleton style={{ height: 58 }} />
        </View>
      ) : (
        <>
          {missing ? <ErrorState title="This quiz is not available">It may have been deleted, or it has no questions.</ErrorState> : <ErrorState title="The quiz did not load" onRetry={retry} />}
          <Button kind="outline" onPress={() => goBack(ALL_QUIZZES)} style={styles.back}>
            All quizzes
          </Button>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  loading: { gap: 12, paddingTop: 20 },
  back: { alignSelf: 'flex-start', marginTop: 20 },
});
