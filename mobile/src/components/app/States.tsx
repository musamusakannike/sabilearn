import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { color, radius } from '@/theme';
import Button from './Button';
import { LizardAsleep, LizardReading } from './Lizard';
import { Body, Heading, Subheading } from './Text';

/** Nothing here yet. Says why, and what to do about it. */
export function EmptyState({ title, children, action, art = true }: { title: string; children?: string; action?: React.ReactNode; art?: boolean }) {
  return (
    <View style={styles.empty}>
      {art ? <LizardAsleep width={210} style={styles.art} /> : null}
      <Heading>{title}</Heading>
      {children ? <Body>{children}</Body> : null}
      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
}

export function ErrorState({ title = 'This did not load', children = 'Check your connection, then try again. Your progress is safe.', onRetry }: { title?: string; children?: string; onRetry?: () => void }) {
  return (
    <View accessibilityRole="alert" style={styles.error}>
      <Subheading>{title}</Subheading>
      <Body>{children}</Body>
      {onRetry ? (
        <Button kind="outline" onPress={onRetry} style={styles.retry}>
          Try again
        </Button>
      ) : null}
    </View>
  );
}

/** What went wrong with a form or a button, next to it. */
export function Problem({ children, style }: { children?: string | null; style?: StyleProp<ViewStyle> }) {
  if (!children) return null;
  return (
    <View accessibilityRole="alert" accessibilityLiveRegion="assertive" style={[styles.problem, style]}>
      <Body tone="danger">{children}</Body>
    </View>
  );
}

/** Grey block in the shape of what is loading. Still, on purpose: nothing pulses. */
export const Skeleton = ({ style }: { style?: StyleProp<ViewStyle> }) => <View style={[styles.skeleton, style]} />;

export function LoadingRows({ rows = 3, label = 'Loading' }: { rows?: number; label?: string }) {
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={label}>
      {Array.from({ length: rows }, (_, index) => (
        <View key={index} style={styles.loadingRow}>
          <Skeleton style={styles.picture} />
          <View style={styles.lines}>
            <Skeleton style={{ height: 18, width: '70%' }} />
            <Skeleton style={{ height: 14, width: '40%' }} />
          </View>
        </View>
      ))}
    </View>
  );
}

/** For waits of more than a couple of seconds. */
export function Working({ title, children }: { title: string; children?: string }) {
  return (
    <View accessibilityLiveRegion="polite" style={styles.empty}>
      <LizardReading width={170} style={styles.art} />
      <Heading>{title}</Heading>
      {children ? <Body>{children}</Body> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { paddingVertical: 20, gap: 8 },
  art: { marginBottom: 12 },
  action: { marginTop: 12 },
  error: { gap: 6, padding: 20, borderRadius: radius.panel, backgroundColor: color.sunken },
  retry: { alignSelf: 'flex-start', marginTop: 10 },
  problem: { padding: 16, borderRadius: radius.control, backgroundColor: color.dangerSoft },
  skeleton: { borderRadius: radius.control, backgroundColor: color.sunken },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: color.line },
  picture: { width: 88, height: 62 },
  lines: { flex: 1, gap: 9 },
});
