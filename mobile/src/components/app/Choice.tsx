import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { IconCheck } from '@tabler/icons-react-native';
import { color, font, radius, TOUCH } from '@/theme';
import * as haptics from '@/lib/haptics';
import { Small, Strong } from './Text';

interface ChoiceProps<T extends string | number> {
  label: string;
  hint?: string;
  value: T | null;
  onChange: (value: T) => void;
  items: { value: T; label: string; hint?: string }[];
  error?: string;
  disabled?: boolean;
  /** One under the other. Used when choices have a hint or long names. */
  stacked?: boolean;
  /** Two or three short names that share the whole width equally. */
  even?: boolean;
  /** For screen readers only, when what is being picked is plain to see. */
  hideLabel?: boolean;
}

/** Pick one. The picked one is violet, and says so to screen readers. */
export default function Choice<T extends string | number>({ label, hint, value, onChange, items, error, disabled, stacked, even, hideLabel }: ChoiceProps<T>) {
  return (
    <View style={styles.wrap}>
      {!hideLabel ? <Strong>{label}</Strong> : null}
      {hint ? <Small>{hint}</Small> : null}
      <View accessibilityRole="radiogroup" accessibilityLabel={label} style={[styles.group, stacked && styles.stacked]}>
        {items.map((item) => {
          const picked = item.value === value;
          return (
            <Pressable
              key={String(item.value)}
              accessibilityRole="radio"
              accessibilityState={{ checked: picked, disabled }}
              aria-checked={picked}
              disabled={disabled}
              onPress={() => {
                haptics.selection();
                onChange(item.value);
              }}
              style={[styles.item, !stacked && styles.inline, even && styles.even, picked && styles.picked]}
            >
              <Strong style={[styles.text, picked && styles.pickedText]}>{item.label}</Strong>
              {item.hint ? <Small style={picked && styles.pickedText}>{item.hint}</Small> : null}
            </Pressable>
          );
        })}
      </View>
      {error ? (
        <Small tone="danger" accessibilityLiveRegion="polite">
          {error}
        </Small>
      ) : null}
    </View>
  );
}

interface MultiChoiceProps {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  items: { value: string; label: string }[];
  /** Stops the last one being cleared. */
  atLeastOne?: boolean;
}

/** Pick any number. A tick shows which, so it does not look like pick-one. */
export function MultiChoice({ label, value, onChange, items, atLeastOne }: MultiChoiceProps) {
  const toggle = (item: string) => {
    const next = value.includes(item) ? value.filter((other) => other !== item) : [...value, item];
    if (next.length || !atLeastOne) onChange(next);
  };
  return (
    <View style={styles.wrap}>
      <Strong>{label}</Strong>
      <View style={styles.group}>
        {items.map((item) => {
          const picked = value.includes(item.value);
          return (
            <Pressable
              key={item.value}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: picked }}
              aria-checked={picked}
              onPress={() => {
                haptics.selection();
                toggle(item.value);
              }}
              style={[styles.item, styles.inline, styles.multi, picked && styles.picked]}
            >
              {picked ? <IconCheck size={18} strokeWidth={3} color={color.white} /> : null}
              <Strong style={[styles.text, picked && styles.pickedText]}>{item.label}</Strong>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  group: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 2 },
  stacked: { flexDirection: 'column', flexWrap: 'nowrap' },
  item: { minHeight: TOUCH, justifyContent: 'center', paddingHorizontal: 14, paddingVertical: 10, borderWidth: 1.5, borderColor: color.ink500, borderRadius: radius.control, backgroundColor: color.card },
  inline: { minWidth: TOUCH, alignItems: 'center' },
  // Shares the row, and moves to a second one when large text does not fit.
  even: { flexGrow: 1, flexShrink: 0, maxWidth: '100%', paddingHorizontal: 6 },
  multi: { flexDirection: 'row', gap: 6 },
  picked: { backgroundColor: color.violet, borderColor: color.violet },
  text: { fontFamily: font.medium },
  pickedText: { color: color.white },
});
