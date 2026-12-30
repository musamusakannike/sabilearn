import React, { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { color } from '@/theme';
import { leaderboardApi } from '@/lib/api';
import type { LeaderboardUser } from '@/lib/types';
import { useLoad } from '@/lib/useLoad';
import { useAuthStore } from '@/store/auth.store';
import Button from '@/components/app/Button';
import Screen from '@/components/app/Screen';
import { EmptyState, ErrorState, LoadingRows } from '@/components/app/States';
import Tabs from '@/components/app/Tabs';
import { Body, Strong } from '@/components/app/Text';
import { BoardRow } from '@/components/home/WeekBoard';

type Timeframe = '24h' | '3d' | '1w' | '1m';

const PERIODS: { value: Timeframe; label: string }[] = [
  { value: '24h', label: '24 hours' },
  { value: '3d', label: '3 days' },
  { value: '1w', label: '7 days' },
  { value: '1m', label: '30 days' },
];

export default function LeaderboardScreen() {
  const [timeframe, setTimeframe] = useState<Timeframe>('1w');
  const user = useAuthStore((state) => state.user);
  const { data, failure, reload, refreshing, refresh } = useLoad(
    useCallback(async () => {
      const people = ((await leaderboardApi.get(timeframe)).data.data ?? []) as LeaderboardUser[];
      return { timeframe, people: people.filter((person) => person.periodXp > 0) };
    }, [timeframe])
  );
  // A list for another period is not this one's answer.
  const people = data?.timeframe === timeframe ? data.people : null;
  const mine = people?.findIndex((person) => person._id === (user?._id || user?.id)) ?? -1;

  return (
    <Screen title="Leaderboard" lede="XP comes from finishing lessons and passing chapter tests." back="/(tabs)" onRefresh={refresh} refreshing={refreshing}>
      <Tabs label="Time period" value={timeframe} onChange={setTimeframe} items={PERIODS} />
      <View style={styles.body}>
        {people?.length ? (
          <>
            {mine >= 0 ? <Strong>You are number {mine + 1}.</Strong> : <Body>You are not on this list yet. Finish a lesson to earn XP.</Body>}
            <View style={styles.list}>
              {people.map((person, index) => (
                <BoardRow key={person._id} person={person} rank={index + 1} you={index === mine} />
              ))}
            </View>
          </>
        ) : people ? (
          <EmptyState title="Nobody is on the list yet" action={<Button onPress={() => router.push('/(tabs)/courses')}>Go to courses</Button>}>
            Finish a lesson and you will be first.
          </EmptyState>
        ) : failure !== null ? (
          <ErrorState onRetry={reload}>The leaderboard did not load. Check your connection, then try again.</ErrorState>
        ) : (
          <LoadingRows rows={6} label="Loading the leaderboard" />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { marginTop: 18 },
  list: { marginTop: 14, borderTopWidth: 2, borderTopColor: color.ink900 },
});
