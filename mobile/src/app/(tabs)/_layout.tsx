import { Tabs } from 'expo-router';
import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { color, font } from '@/theme';
import { isLiquidGlassSupported } from '@/hooks/useLiquidGlass';
import FallbackTabBar, { type FallbackTabBarProps } from '@/components/navigation/FallbackTabBar';
import * as haptics from '@/lib/haptics';

/** Apple's own tab bar, on iPhones that have the glass one. */
function AppleTabs() {
  const page = { backgroundColor: color.page };
  return (
    <NativeTabs
      minimizeBehavior="onScrollDown"
      tintColor={color.violet}
      iconColor={{ default: color.ink700, selected: color.violet }}
      labelStyle={{
        default: { color: color.ink700, fontFamily: font.medium, fontSize: 11 },
        selected: { color: color.violet, fontFamily: font.semibold, fontSize: 11 },
      }}
      screenListeners={{ tabPress: () => haptics.selection() }}
    >
      <NativeTabs.Trigger name="index" contentStyle={page}>
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'house', selected: 'house.fill' }} md="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="courses" contentStyle={page}>
        <NativeTabs.Trigger.Label>Courses</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'book', selected: 'book.fill' }} md="menu_book" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="ai-quiz" contentStyle={page}>
        <NativeTabs.Trigger.Label>Quizzes</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="checklist" md="checklist" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="playground" contentStyle={page}>
        <NativeTabs.Trigger.Label>Code</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="chevron.left.forwardslash.chevron.right" md="code" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="profile" contentStyle={page}>
        <NativeTabs.Trigger.Label>You</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'person', selected: 'person.fill' }} md="person" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

function FlatTabs() {
  return (
    <Tabs tabBar={(props) => <FallbackTabBar {...(props as unknown as FallbackTabBarProps)} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="courses" options={{ title: 'Courses' }} />
      <Tabs.Screen name="ai-quiz" options={{ title: 'Quizzes' }} />
      <Tabs.Screen name="playground" options={{ title: 'Code' }} />
      <Tabs.Screen name="profile" options={{ title: 'You' }} />
    </Tabs>
  );
}

export default function TabsLayout() {
  return isLiquidGlassSupported() ? <AppleTabs /> : <FlatTabs />;
}
