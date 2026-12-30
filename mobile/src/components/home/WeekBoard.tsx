import React from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { color, font, TOUCH } from '@/theme';
import { displayName } from '@/lib/person';
import type { LeaderboardUser } from '@/lib/types';
import Avatar from '@/components/app/Avatar';
import { Body, Heading, Strong, TextLink } from '@/components/app/Text';

/** 1240 as "1,240". Written out because not every Android build ships number formats. */
export const withCommas = (value: number) => String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

export function BoardRow({ person, rank, you }: { person: LeaderboardUser; rank: number; you: boolean }) {
  const tone = you ? 'white' : 'strong';
  const name = displayName(person) || 'A student';
  return (
    <View accessible accessibilityLabel={`${rank}. ${name}${you ? ', you' : ''}. ${withCommas(person.periodXp)} XP`} style={[styles.row, you && styles.you]}>
      <Strong tone={tone} style={styles.rank}>
        {rank}
      </Strong>
      <Avatar person={person} size={36} />
      <Body tone={tone} numberOfLines={1} style={styles.name}>
        {name}
        {you ? ' (you)' : ''}
      </Body>
      <Strong tone={tone}>{withCommas(person.periodXp)} XP</Strong>
    </View>
  );
}

/** Top three of the last 7 days, plus the student's own row when they are lower down. */
export default function WeekBoard({ people, myId }: { people: LeaderboardUser[]; myId?: string }) {
  const mine = people.findIndex((person) => person._id === myId);
  return (
    <View>
      <Heading>Last 7 days</Heading>
      <View style={styles.list}>
        {people.slice(0, 3).map((person, index) => (
          <BoardRow key={person._id} person={person} rank={index + 1} you={index === mine} />
        ))}
        {mine > 2 ? <BoardRow person={people[mine]} rank={mine + 1} you /> : null}
      </View>
      {mine < 0 ? <Body style={styles.note}>Finish a lesson and your name goes on this list.</Body> : null}
      <TextLink onPress={() => router.push('/leaderboard')} style={styles.link}>
        See the full leaderboard
      </TextLink>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { marginTop: 12, borderTopWidth: 1, borderTopColor: color.line },
  row: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: color.line },
  you: { backgroundColor: color.violet, borderBottomColor: color.violet },
  rank: { minWidth: 26, fontFamily: font.headline, fontSize: 18 },
  name: { flex: 1, fontFamily: font.medium },
  note: { marginTop: 12 },
  link: { minHeight: TOUCH, paddingTop: 12, alignSelf: 'flex-start' },
});
