import React from 'react';
import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { router, type Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconArrowLeft } from '@tabler/icons-react-native';
import { color, GUTTER } from '@/theme';
import { isLiquidGlassSupported } from '@/hooks/useLiquidGlass';
import OfflineBanner from '@/components/common/OfflineBanner';
import IconButton from './IconButton';
import { Body, Title } from './Text';

/** Goes back, or to a sensible place when this was the first screen opened, for example from a notification. */
export const goBack = (fallback: Href) => (router.canGoBack() ? router.back() : router.replace(fallback));

export function BackButton({ to }: { to: Href }) {
  return (
    <IconButton label="Go back" onPress={() => goBack(to)}>
      <IconArrowLeft size={26} color={color.ink900} />
    </IconButton>
  );
}

interface ScreenProps {
  title?: string;
  lede?: string;
  /** Shows a back arrow. Used as the destination when there is nothing to go back to. */
  back?: Href;
  /** Small controls at the top right. */
  actions?: React.ReactNode;
  children?: React.ReactNode;
  /** Stays in view at the bottom. */
  footer?: React.ReactNode;
  onRefresh?: () => void;
  refreshing?: boolean;
  /** Room under the last thing. Tab screens have the tab bar below them already. */
  inTabs?: boolean;
  scrollRef?: React.Ref<ScrollView>;
  contentStyle?: StyleProp<ViewStyle>;
}

/** Apple's see-through tab bar lies on top of the page, so the last thing needs room to clear it. */
const UNDER_GLASS = isLiquidGlassSupported() ? 96 : 40;

/** A page that scrolls: paper background, safe areas, an optional title row, and pull to refresh. */
export default function Screen({ title, lede, back, actions, children, footer, onRefresh, refreshing = false, inTabs, scrollRef, contentStyle }: ScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <View collapsable={false} style={[styles.page, { paddingTop: insets.top }]}>
      <OfflineBanner />
      {back ? (
        <View style={styles.bar}>
          <BackButton to={back} />
          <View style={styles.actions}>{actions}</View>
        </View>
      ) : null}
      <KeyboardAvoidingView behavior="padding" enabled={Platform.OS === 'ios'} style={styles.fill}>
        <ScrollView
          ref={scrollRef}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={color.violet} colors={[color.violet]} /> : undefined}
          contentContainerStyle={[styles.content, { paddingTop: back ? 4 : 20, paddingBottom: inTabs ? UNDER_GLASS : footer ? 40 : insets.bottom + 40 }, contentStyle]}
        >
          {title ? (
            <View style={styles.head}>
              <View style={styles.titleRow}>
                <Title style={styles.fill}>{title}</Title>
                {!back ? actions : null}
              </View>
              {lede ? <Body style={styles.lede}>{lede}</Body> : null}
            </View>
          ) : null}
          {children}
        </ScrollView>
        {footer ? <View style={[styles.footer, { paddingBottom: inTabs ? 12 : Math.max(insets.bottom, 12) }]}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: color.page },
  fill: { flex: 1 },
  bar: { width: '100%', maxWidth: 720, alignSelf: 'center', minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8 },
  actions: { flexDirection: 'row', alignItems: 'center' },
  content: { width: '100%', maxWidth: 720, alignSelf: 'center', paddingHorizontal: GUTTER },
  head: { marginBottom: 24 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  lede: { marginTop: 8 },
  footer: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: 10, paddingHorizontal: GUTTER, paddingTop: 12, borderTopWidth: 1, borderTopColor: color.line, backgroundColor: color.page },
});
