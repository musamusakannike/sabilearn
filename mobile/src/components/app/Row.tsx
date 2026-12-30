import React from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import { IconChevronRight } from '@tabler/icons-react-native';
import { color, TOUCH } from '@/theme';
import * as haptics from '@/lib/haptics';
import { Small, Strong } from './Text';

interface RowProps {
  title: string;
  detail?: string;
  /** Short value at the right, such as the plan name. */
  value?: string;
  onPress: () => void;
  danger?: boolean;
  /** Opens another screen. Off for rows that act on the spot. */
  opens?: boolean;
  left?: React.ReactNode;
  label?: string;
  /** A second button at the end, such as delete. */
  action?: React.ReactNode;
}

/** One line of a ruled list. */
export default function Row({ title, detail, value, onPress, danger, opens = true, left, label, action }: RowProps) {
  const line = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        haptics.light();
        onPress();
      }}
      style={({ pressed }) => [styles.row, action ? styles.beside : null, pressed && styles.pressed]}
    >
      {left}
      <View style={styles.words}>
        <Strong tone={danger ? 'danger' : 'strong'} style={styles.title}>
          {title}
        </Strong>
        {detail ? <Small>{detail}</Small> : null}
      </View>
      {value ? <Small style={styles.value}>{value}</Small> : null}
      {opens ? <IconChevronRight size={20} color={color.ink500} /> : null}
    </Pressable>
  );
  if (!action) return line;
  return (
    <View style={styles.withAction}>
      {line}
      {action}
    </View>
  );
}

export function SwitchRow({ title, detail, value, onChange, disabled }: { title: string; detail?: string; value: boolean; onChange: (value: boolean) => void; disabled?: boolean }) {
  return (
    <View style={styles.row}>
      <View style={styles.words}>
        <Strong style={styles.title}>{title}</Strong>
        {detail ? <Small>{detail}</Small> : null}
      </View>
      <Switch
        accessibilityLabel={title}
        value={value}
        disabled={disabled}
        onValueChange={(next) => {
          haptics.selection();
          onChange(next);
        }}
        trackColor={{ false: color.ink500, true: color.violet }}
        thumbColor={color.white}
        ios_backgroundColor={color.ink500}
        {...({ activeThumbColor: color.white } as object)}
      />
    </View>
  );
}

/** The rule above the first row. */
export const List = ({ children }: { children: React.ReactNode }) => <View style={styles.list}>{children}</View>;

const styles = StyleSheet.create({
  list: { borderTopWidth: 1, borderTopColor: color.line },
  row: { minHeight: TOUCH + 12, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: color.line },
  beside: { flex: 1, minWidth: 0, borderBottomWidth: 0 },
  withAction: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: color.line },
  pressed: { backgroundColor: color.sunken },
  words: { flex: 1, minWidth: 0, gap: 1 },
  title: { fontSize: 17 },
  value: { flexShrink: 0 },
});
