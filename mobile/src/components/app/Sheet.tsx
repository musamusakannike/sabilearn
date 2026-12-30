import React, { useCallback, useRef, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconX } from '@tabler/icons-react-native';
import { color, GUTTER, radius } from '@/theme';
import Button from './Button';
import IconButton from './IconButton';
import { Body, Heading } from './Text';

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children?: React.ReactNode;
  /** Stays in view under the scrolling part. */
  footer?: React.ReactNode;
  scrollRef?: React.Ref<ScrollView>;
}

/** Slides up from the bottom. For a short choice or a side task, never for a whole screen. */
export default function Sheet({ open, onClose, title, children, footer, scrollRef }: SheetProps) {
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  return (
    <Modal visible={open} transparent statusBarTranslucent navigationBarTranslucent animationType={still ? 'none' : 'slide'} onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" enabled={Platform.OS !== 'web'} style={styles.fill}>
        <Pressable accessible={false} importantForAccessibility="no" tabIndex={-1} style={[StyleSheet.absoluteFill, styles.scrim]} onPress={onClose} />
        <View accessibilityViewIsModal role="dialog" aria-label={title} style={[styles.panel, { marginTop: insets.top + 24, paddingBottom: Math.max(insets.bottom, 16) }]}>
          <View style={styles.head}>
            <Heading style={styles.title}>{title}</Heading>
            <IconButton label="Close" onPress={onClose} style={styles.close}>
              <IconX size={24} color={color.ink900} />
            </IconButton>
          </View>
          {children ? (
            <ScrollView ref={scrollRef} keyboardShouldPersistTaps="handled" style={styles.scroll} contentContainerStyle={styles.body}>
              {children}
            </ScrollView>
          ) : null}
          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

interface Question {
  title: string;
  body: string;
  yes: string;
  no?: string;
  danger?: boolean;
}

/**
 * Asks before something that cannot be undone. The same on every platform:
 * React Native's own Alert does nothing in a browser.
 *
 * const [ask, dialog] = useConfirm();  if (await ask({...})) remove();
 */
export function useConfirm(): [(question: Question) => Promise<boolean>, React.ReactElement] {
  const [question, setQuestion] = useState<Question | null>(null);
  const [open, setOpen] = useState(false);
  const answer = useRef<(value: boolean) => void>(undefined);

  const ask = useCallback((next: Question) => {
    setQuestion(next);
    setOpen(true);
    return new Promise<boolean>((resolve) => {
      answer.current = resolve;
    });
  }, []);

  const reply = (value: boolean) => {
    setOpen(false);
    answer.current?.(value);
  };

  const dialog = (
    <Sheet
      open={open}
      onClose={() => reply(false)}
      title={question?.title ?? ''}
      footer={
        <>
          <Button kind={question?.danger ? 'danger' : 'gold'} onPress={() => reply(true)}>
            {question?.yes ?? ''}
          </Button>
          <Button kind="outline" onPress={() => reply(false)}>
            {question?.no ?? 'Cancel'}
          </Button>
        </>
      }
    >
      <Body>{question?.body}</Body>
    </Sheet>
  );
  return [ask, dialog];
}

const styles = StyleSheet.create({
  fill: { flex: 1, justifyContent: 'flex-end' },
  // Browsers focus this when the sheet opens, and would draw a ring around the whole screen.
  scrim: { backgroundColor: color.scrim, ...({ outlineStyle: 'none' } as object) },
  panel: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    flexShrink: 1,
    backgroundColor: color.page,
    borderTopLeftRadius: radius.panel,
    borderTopRightRadius: radius.panel,
    paddingTop: 16,
  },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingLeft: GUTTER, paddingRight: 8 },
  title: { flex: 1, paddingTop: 9 },
  close: { marginTop: 0 },
  scroll: { flexGrow: 0, flexShrink: 1 },
  body: { paddingHorizontal: GUTTER, paddingTop: 8, paddingBottom: 20 },
  footer: { gap: 10, paddingHorizontal: GUTTER, paddingTop: 4 },
});
