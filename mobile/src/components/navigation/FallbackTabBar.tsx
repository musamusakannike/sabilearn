import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconBook, IconCode, IconHome, IconListCheck, IconUser } from '@tabler/icons-react-native';
import { color, font, radius } from '@/theme';
import * as haptics from '@/lib/haptics';

const ICONS: Record<string, typeof IconHome> = { index: IconHome, courses: IconBook, 'ai-quiz': IconListCheck, playground: IconCode, profile: IconUser };

export type FallbackTabBarProps = {
  state: { index: number; routes: { key: string; name: string }[] };
  descriptors: Record<string, { options: { title?: string } }>;
  navigation: { emit: (event: object) => { defaultPrevented: boolean }; navigate: (name: string) => void };
};

/** The flat tab bar, for Android, browsers and iPhones without Apple's glass one. */
export default function FallbackTabBar({ state, descriptors, navigation }: FallbackTabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 6) }]}>
      <View accessibilityRole="tablist" accessibilityLabel="Main pages" style={styles.row}>
        {state.routes.map((route, index) => {
          const here = index === state.index;
          const Icon = ICONS[route.name] ?? IconHome;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: here }}
              onPress={() => {
                haptics.selection();
                const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!here && !event.defaultPrevented) navigation.navigate(route.name);
              }}
              style={styles.item}
            >
              <View style={[styles.icon, here && styles.here]}>
                <Icon size={24} color={here ? color.white : color.ink700} />
              </View>
              <Text numberOfLines={1} maxFontSizeMultiplier={1.2} style={[styles.label, here && styles.labelHere]}>
                {descriptors[route.key]?.options.title ?? route.name}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { borderTopWidth: 1, borderTopColor: color.line, backgroundColor: color.page, paddingTop: 6 },
  row: { width: '100%', maxWidth: 640, alignSelf: 'center', flexDirection: 'row' },
  item: { flex: 1, minWidth: 0, minHeight: 54, alignItems: 'center', gap: 2 },
  icon: { width: 48, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: radius.control },
  here: { backgroundColor: color.violet },
  label: { fontFamily: font.medium, fontSize: 14, lineHeight: 19, color: color.ink700 },
  labelHere: { fontFamily: font.semibold, color: color.ink900 },
});
