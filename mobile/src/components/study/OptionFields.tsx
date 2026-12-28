import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { IconCheck } from '@tabler/icons-react-native';
import type { Choice } from '@/lib/study';
import { fontFamilies, fontSizes, spacing } from '@/theme';
import { AI, BORDER, INK, MUTED } from '@/theme/brand';
import * as haptics from '@/lib/haptics';

const SELECTED = '#EFEDFD';

function Group({ label, large, children }: { label: string; large?: boolean; children: ReactNode }) {
  return (
    <View style={styles.group}>
      <Text accessibilityRole="header" style={large ? styles.heading : styles.label}>{label}</Text>
      {children}
    </View>
  );
}

interface FieldProps<T> {
  label: string;
  choices: Choice<T>[];
  value: T;
  onChange: (value: T) => void;
}

/** Pick one: full-width rows with a line of explanation. */
export function CardChoice<T extends string>({ label, choices, value, onChange }: FieldProps<T>) {
  return (
    <Group label={label} large>
      {choices.map((choice) => {
        const selected = choice.value === value;
        return (
          <Pressable
            key={choice.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            onPress={() => {
              haptics.selection();
              onChange(choice.value);
            }}
            style={({ pressed }) => [styles.card, selected && styles.selected, pressed && styles.pressed]}
          >
            <View style={styles.cardText}>
              <Text style={styles.cardLabel}>{choice.label}</Text>
              {choice.hint ? <Text style={styles.hint}>{choice.hint}</Text> : null}
            </View>
            <View style={[styles.radio, selected && styles.radioOn]}>{selected ? <IconCheck size={14} color="#FFFFFF" strokeWidth={3} /> : null}</View>
          </Pressable>
        );
      })}
    </Group>
  );
}

function Pill({ label, selected, role, onPress }: { label: string; selected: boolean; role: 'radio' | 'checkbox'; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityState={{ checked: selected }}
      onPress={() => {
        haptics.selection();
        onPress();
      }}
      style={({ pressed }) => [styles.pill, selected && styles.selected, pressed && styles.pressed]}
    >
      {role === 'checkbox' && selected ? <IconCheck size={14} color={AI} strokeWidth={3} /> : null}
      <Text style={[styles.pillText, selected && styles.pillTextOn]}>{label}</Text>
    </Pressable>
  );
}

export function PillChoice<T extends string | number>({ label, choices, value, onChange }: FieldProps<T>) {
  return (
    <Group label={label}>
      <View style={styles.pills}>
        {choices.map((c) => (
          <Pill key={c.value} role="radio" label={c.label} selected={c.value === value} onPress={() => onChange(c.value)} />
        ))}
      </View>
    </Group>
  );
}

export function PillMulti({ label, choices, value, onChange, atLeastOne }: {
  label: string;
  choices: Choice<string>[];
  value: string[];
  onChange: (value: string[]) => void;
  atLeastOne?: boolean;
}) {
  const toggle = (item: string) => {
    const next = value.includes(item) ? value.filter((v) => v !== item) : [...value, item];
    if (next.length || !atLeastOne) onChange(next);
  };
  return (
    <Group label={label}>
      <View style={styles.pills}>
        {choices.map((c) => (
          <Pill key={c.value} role="checkbox" label={c.label} selected={value.includes(c.value)} onPress={() => toggle(c.value)} />
        ))}
      </View>
    </Group>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
  heading: { fontSize: fontSizes.md, fontFamily: fontFamilies.sansBold, color: INK, marginBottom: 2 },
  label: { fontSize: fontSizes.sm, fontFamily: fontFamilies.sansSemiBold, color: INK },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.base,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: BORDER,
    backgroundColor: '#FFFFFF',
  },
  selected: { borderColor: AI, backgroundColor: SELECTED },
  pressed: { opacity: 0.8 },
  cardText: { flex: 1, gap: 2 },
  cardLabel: { fontSize: fontSizes.base, fontFamily: fontFamilies.sansSemiBold, color: INK },
  hint: { fontSize: fontSizes.sm, lineHeight: 20, fontFamily: fontFamilies.sans, color: MUTED },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, borderColor: BORDER, alignItems: 'center', justifyContent: 'center' },
  radioOn: { backgroundColor: AI, borderColor: AI },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  pill: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.base,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: BORDER,
    backgroundColor: '#FFFFFF',
  },
  pillText: { fontSize: fontSizes.sm, fontFamily: fontFamilies.sansMedium, color: INK },
  pillTextOn: { color: AI },
});
