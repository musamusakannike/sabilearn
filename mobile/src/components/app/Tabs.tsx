import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { color, font, GUTTER, TOUCH } from '@/theme';
import * as haptics from '@/lib/haptics';

interface TabsProps<T extends string> {
  label: string;
  value: T;
  onChange: (value: T) => void;
  items: { value: T; label: string; count?: number }[];
}

/** Switches what the list below shows. Reaches the screen edges, so the last tab is not cut off at the margin. */
export default function Tabs<T extends string>({ label, value, onChange, items }: TabsProps<T>) {
  return (
    <View accessibilityRole="tablist" accessibilityLabel={label} style={styles.bar}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {items.map((item) => {
          const active = item.value === value;
          return (
            <Pressable
              key={item.value}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => {
                haptics.selection();
                onChange(item.value);
              }}
              style={[styles.tab, active && styles.active]}
            >
              <Text style={[styles.text, active && styles.activeText]}>
                {item.label}
                {item.count !== undefined ? <Text style={styles.count}> {item.count}</Text> : null}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { marginHorizontal: -GUTTER, borderBottomWidth: 1, borderBottomColor: color.line },
  row: { paddingHorizontal: GUTTER, gap: 24 },
  tab: { minHeight: TOUCH, minWidth: 36, justifyContent: 'center', borderBottomWidth: 3, borderBottomColor: 'transparent' },
  active: { borderBottomColor: color.violet },
  text: { fontFamily: font.semibold, fontSize: 16, lineHeight: 23, color: color.ink700 },
  activeText: { color: color.ink900 },
  count: { fontFamily: font.text, color: color.ink700 },
});
