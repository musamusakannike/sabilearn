import React, { useEffect, useRef } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconX } from '@tabler/icons-react-native';
import { color, font, GUTTER } from '@/theme';
import OfflineBanner from '@/components/common/OfflineBanner';
import IconButton from './IconButton';
import { Small } from './Text';

interface FocusFrameProps {
  /** What is open, for screen readers. */
  title: string;
  step: number;
  total: number;
  onClose: () => void;
  closeLabel: string;
  tools?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  /** Goes back to the top when this changes. */
  scrollKey?: React.Key;
}

/** One task on the screen: a lesson, a test or a quiz. Progress on top, the next action always at the bottom. */
export default function FocusFrame({ title, step, total, onClose, closeLabel, tools, footer, children, scrollKey }: FocusFrameProps) {
  const insets = useSafeAreaInsets();
  const body = useRef<ScrollView>(null);
  useEffect(() => {
    body.current?.scrollTo({ y: 0, animated: false });
  }, [scrollKey]);

  return (
    <View style={[styles.page, { paddingTop: insets.top }]}>
      <OfflineBanner />
      <View style={styles.header}>
        <View style={styles.bar}>
          <IconButton label={closeLabel} onPress={onClose}>
            <IconX size={26} color={color.ink900} />
          </IconButton>
          <View accessible accessibilityRole="progressbar" accessibilityLabel={title} accessibilityValue={{ min: 1, max: total, now: step, text: `${step} of ${total}` }} style={styles.steps}>
            {total <= 14 ? (
              Array.from({ length: total }, (_, index) => <View key={index} style={[styles.step, index < step && styles.done]} />)
            ) : (
              <View style={styles.step}>
                <View style={[styles.done, styles.long, { width: `${(step / total) * 100}%` }]} />
              </View>
            )}
          </View>
          <Small tone="strong" aria-hidden style={styles.count}>
            {step} of {total}
          </Small>
          {tools}
        </View>
      </View>
      <KeyboardAvoidingView behavior="padding" enabled={Platform.OS === 'ios'} style={styles.fill}>
        <ScrollView ref={body} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          {children}
        </ScrollView>
        {footer ? (
          <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
            <View style={styles.actions}>{footer}</View>
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: color.page },
  fill: { flex: 1 },
  header: { borderBottomWidth: 1, borderBottomColor: color.line },
  bar: { width: '100%', maxWidth: 720, alignSelf: 'center', minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8 },
  steps: { flex: 1, minWidth: 0, height: 10, flexDirection: 'row', gap: 4 },
  step: { flex: 1, borderRadius: 2, overflow: 'hidden', backgroundColor: color.ink100 },
  done: { backgroundColor: color.violet },
  long: { height: '100%' },
  count: { fontFamily: font.semibold, marginHorizontal: 4 },
  content: { width: '100%', maxWidth: 720, alignSelf: 'center', paddingHorizontal: GUTTER, paddingTop: 26, paddingBottom: 48 },
  footer: { borderTopWidth: 1, borderTopColor: color.line, paddingTop: 12, paddingHorizontal: GUTTER, backgroundColor: color.page },
  actions: { width: '100%', maxWidth: 680, alignSelf: 'center', flexDirection: 'row', gap: 10 },
});
