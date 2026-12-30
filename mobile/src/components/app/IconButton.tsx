import React from 'react';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { color, radius, TOUCH } from '@/theme';
import * as haptics from '@/lib/haptics';

/** An icon with no words. The label is read out by screen readers. */
export default function IconButton({ label, onPress, children, disabled, style }: { label: string; onPress: () => void; children: React.ReactNode; disabled?: boolean; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => {
        haptics.light();
        onPress();
      }}
      style={({ pressed }) => [styles.button, pressed && styles.pressed, disabled && styles.off, style]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center', borderRadius: radius.control },
  pressed: { backgroundColor: color.sunken },
  off: { opacity: 0.4 },
});
