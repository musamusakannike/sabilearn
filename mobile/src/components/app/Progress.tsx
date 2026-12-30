import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { color } from '@/theme';

/** Progress in violet on a visible track. Always give it a label for screen readers. */
export default function Progress({ value, label, onViolet, style }: { value: number; label: string; onViolet?: boolean; style?: StyleProp<ViewStyle> }) {
  const percent = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      style={[styles.track, onViolet && { backgroundColor: color.violetDark }, style]}
    >
      <View style={[styles.fill, { width: `${percent}%` }, onViolet && { backgroundColor: color.white }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 10, borderRadius: 2, overflow: 'hidden', backgroundColor: color.ink100 },
  fill: { height: '100%', backgroundColor: color.violet },
});
