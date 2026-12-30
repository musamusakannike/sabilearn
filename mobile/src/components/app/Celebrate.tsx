import React, { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import ConfettiCannon from 'react-native-confetti-cannon';
import { useReducedMotion } from 'react-native-reanimated';
import { color } from '@/theme';
import * as haptics from '@/lib/haptics';

/** Paper confetti, once. For passing a test or finishing a course, nothing smaller. */
export default function Celebrate() {
  const { width } = useWindowDimensions();
  const still = useReducedMotion();
  useEffect(() => {
    haptics.success();
  }, []);
  if (still) return null;
  return (
    <View aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill}>
      <ConfettiCannon count={90} origin={{ x: width / 2, y: -20 }} fadeOut explosionSpeed={350} fallSpeed={2600} colors={[color.gold, color.violet, color.ink900, color.goldDark]} />
    </View>
  );
}
