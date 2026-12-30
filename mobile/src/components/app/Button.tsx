import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { color, font, radius, TOUCH } from '@/theme';
import * as haptics from '@/lib/haptics';

/** gold: the one next step. ink: check or run. outline: everything else. */
export type ButtonKind = 'gold' | 'ink' | 'outline' | 'onViolet' | 'danger';

const LOOK: Record<ButtonKind, { background: string; pressed: string; text: string; border?: string }> = {
  gold: { background: color.gold, pressed: color.goldDark, text: color.ink900 },
  ink: { background: color.ink900, pressed: color.ink700, text: color.white },
  outline: { background: color.card, pressed: color.sunken, text: color.ink900, border: color.ink900 },
  onViolet: { background: color.violet, pressed: color.violetDark, text: color.white, border: color.white },
  danger: { background: color.danger, pressed: color.ink900, text: color.white },
};

interface ButtonProps {
  /** Left out only for a button that is just an icon; then give it a label. */
  children?: string;
  onPress: () => void;
  kind?: ButtonKind;
  /** Shown with a spinner in place of the label while the work is going on. */
  busy?: string | false;
  disabled?: boolean;
  icon?: React.ReactNode;
  /** When the visible words are not enough on their own. */
  label?: string;
  style?: StyleProp<ViewStyle>;
}

export default function Button({ children, onPress, kind = 'gold', busy, disabled, icon, label, style }: ButtonProps) {
  const look = LOOK[kind];
  const off = disabled || Boolean(busy);
  const text = off ? color.ink700 : look.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: off, busy: Boolean(busy) }}
      disabled={off}
      onPress={() => {
        haptics.light();
        onPress();
      }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: off ? color.sunken : pressed ? look.pressed : look.background },
        look.border ? { borderWidth: 1.5, borderColor: off ? color.sunken : look.border } : null,
        style,
      ]}
    >
      {busy ? <ActivityIndicator size="small" color={text} /> : icon ? <View>{icon}</View> : null}
      {busy || children ? (
        <Text maxFontSizeMultiplier={1.6} style={[styles.label, { color: text }]}>
          {busy || children}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: TOUCH + 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderRadius: radius.control,
    paddingHorizontal: 22,
    paddingVertical: 10,
  },
  label: { fontFamily: font.semibold, fontSize: 17, lineHeight: 23, textAlign: 'center', flexShrink: 1 },
});
