import React, { useRef } from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { color, radius } from '@/theme';
import * as haptics from '@/lib/haptics';
import Sheet from './Sheet';
import { Strong } from './Text';

export interface Time {
  /** 0 to 23 */
  hour: number;
  minute: number;
}

/** "5:30 PM" */
export const formatTime = ({ hour, minute }: Time) => `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;

const ROW = 52;
const minutes = (time: Time) => time.hour * 60 + time.minute;
const HALF_HOURS: Time[] = Array.from({ length: 38 }, (_, index) => ({ hour: 5 + Math.floor(index / 2), minute: (index % 2) * 30 }));

/** Every half hour from 5 in the morning. A time saved earlier that falls in between is kept in the list. */
export default function TimeSheet({ open, value, onPick, onClose }: { open: boolean; value: Time; onPick: (time: Time) => void; onClose: () => void }) {
  const list = useRef<ScrollView>(null);
  const times = HALF_HOURS.some((time) => minutes(time) === minutes(value)) ? HALF_HOURS : [...HALF_HOURS, value].sort((a, b) => minutes(a) - minutes(b));
  const at = times.findIndex((time) => minutes(time) === minutes(value));
  return (
    <Sheet open={open} onClose={onClose} title="Pick a time" scrollRef={list}>
      {times.map((time, index) => {
        const picked = index === at;
        return (
          <Pressable
            key={minutes(time)}
            accessibilityRole="radio"
            accessibilityState={{ checked: picked }}
            aria-checked={picked}
            onLayout={picked ? () => list.current?.scrollTo({ y: Math.max(0, index * ROW - ROW * 2), animated: false }) : undefined}
            onPress={() => {
              haptics.selection();
              onPick(time);
              onClose();
            }}
            style={[styles.row, picked && styles.picked]}
          >
            <Strong style={[styles.text, picked && { color: color.white }]}>{formatTime(time)}</Strong>
          </Pressable>
        );
      })}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  row: { height: ROW, justifyContent: 'center', paddingHorizontal: 14, borderRadius: radius.control },
  picked: { backgroundColor: color.violet },
  text: { fontSize: 18 },
});
