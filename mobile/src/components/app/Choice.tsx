import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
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
}

/** Pick one. The picked one is violet, and says so to screen readers. */
export default function Choice<T extends string | number>({ label, hint, value, onChange, items, error, disabled, stacked }: ChoiceProps<T>) {
  return (
    <View style={styles.wrap}>
      {label ? <Strong>{label}</Strong> : null}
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
              style={[styles.item, !stacked && styles.inline, picked && styles.picked]}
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

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  group: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 2 },
  stacked: { flexDirection: 'column', flexWrap: 'nowrap' },
  item: { minHeight: TOUCH, justifyContent: 'center', paddingHorizontal: 14, paddingVertical: 10, borderWidth: 1.5, borderColor: color.ink500, borderRadius: radius.control, backgroundColor: color.card },
  inline: { flexGrow: 1, alignItems: 'center' },
  picked: { backgroundColor: color.violet, borderColor: color.violet },
  text: { fontFamily: font.medium },
  pickedText: { color: color.white },
});
