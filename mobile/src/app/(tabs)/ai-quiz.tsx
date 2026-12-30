import React, { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { IconTrash } from '@tabler/icons-react-native';
import { color } from '@/theme';
import { aiApi } from '@/lib/api';
import { errorMessage } from '@/lib/person';
import { formatDate } from '@/lib/time';
import type { AiHistoryItem } from '@/lib/types';
import { useLoad } from '@/lib/useLoad';
import Button from '@/components/app/Button';
import IconButton from '@/components/app/IconButton';
import Row, { List } from '@/components/app/Row';
import Screen from '@/components/app/Screen';
import { useConfirm } from '@/components/app/Sheet';
import { EmptyState, ErrorState, LoadingRows, Problem } from '@/components/app/States';
import Tabs from '@/components/app/Tabs';
import StudyStudio from '@/components/study/StudyStudio';

const questionCount = (item: AiHistoryItem) => (Array.isArray(item.result) ? item.result.length : Number(item.metadata?.count) || 0);

export default function QuizzesScreen() {
  const { show } = useLocalSearchParams<{ show?: string }>();
  const [tab, setTab] = useState<'make' | 'yours'>(show === 'yours' ? 'yours' : 'make');
  const { data: quizzes, failure, reload, refresh, refreshing, setData } = useLoad(
    useCallback(async () => (await aiApi.history({ type: 'quiz', limit: 20 })).data.data as AiHistoryItem[], [])
  );
  const [problem, setProblem] = useState('');
  const [ask, dialog] = useConfirm();

  const remove = async (quiz: AiHistoryItem) => {
    if (!(await ask({ title: 'Delete this quiz?', body: quiz.title || quiz.prompt, yes: 'Delete quiz', danger: true }))) return;
    setProblem('');
    try {
      await aiApi.deleteHistory(quiz._id);
      setData((list) => list?.filter((item) => item._id !== quiz._id) ?? null);
    } catch (reason) {
      setProblem(errorMessage(reason, 'The quiz was not deleted. Please try again.'));
    }
  };

  return (
    <Screen inTabs title="Quizzes" lede="Practise with questions on exactly what you are studying." onRefresh={refresh} refreshing={refreshing}>
      <Tabs
        label="Quizzes"
        value={tab}
        onChange={setTab}
        items={[
          { value: 'make', label: 'Make a quiz' },
          { value: 'yours', label: 'Your quizzes', count: quizzes?.length || undefined },
        ]}
      />
      {/* Stays mounted, so notes that are uploading and choices already made survive a look at the other tab. */}
      <View style={[styles.part, tab !== 'make' && styles.hidden]}>
        <StudyStudio kind="quiz" />
      </View>
      {tab === 'yours' ? (
        <View style={styles.yours}>
          <Problem>{problem}</Problem>
          {quizzes?.length ? (
            <List>
              {quizzes.map((quiz) => (
                <Row
                  key={quiz._id}
                  title={quiz.title || quiz.prompt}
                  detail={`${questionCount(quiz)} questions, ${formatDate(quiz.createdAt)}`}
                  opens={false}
                  onPress={() => router.push({ pathname: '/ai-quiz/[id]', params: { id: quiz._id } })}
                  action={
                    <IconButton label={`Delete ${quiz.title || quiz.prompt}`} onPress={() => void remove(quiz)}>
                      <IconTrash size={22} color={color.ink700} />
                    </IconButton>
                  }
                />
              ))}
            </List>
          ) : failure !== null ? (
            <ErrorState title="Your quizzes did not load" onRetry={reload} />
          ) : quizzes ? (
            <EmptyState title="No quizzes yet" action={<Button onPress={() => setTab('make')}>Make a quiz</Button>}>
              Quizzes you make are kept here, so you can take them again.
            </EmptyState>
          ) : (
            <LoadingRows label="Loading your quizzes" />
          )}
        </View>
      ) : null}
      {dialog}
    </Screen>
  );
}

const styles = StyleSheet.create({
  part: { marginTop: 22 },
  hidden: { display: 'none' },
  yours: { marginTop: 16, gap: 14 },
});
