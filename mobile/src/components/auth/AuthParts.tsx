import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import * as AppleAuthentication from 'expo-apple-authentication';
import { router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import { color, radius, TOUCH } from '@/theme';
import { isAppleAuthAvailable } from '@/lib/firebase';
import Button from '@/components/app/Button';
import { Body, Small, TextLink } from '@/components/app/Text';

const GoogleMark = () => (
  <Svg width={20} height={20} viewBox="0 0 48 48">
    <Path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <Path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <Path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <Path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </Svg>
);

/** Google everywhere, and Apple's own button where Apple allows it. */
export function OtherWays({ busy, onGoogle, onApple }: { busy: string | null; onGoogle: () => void; onApple: () => void }) {
  const [apple, setApple] = useState(false);
  useEffect(() => {
    isAppleAuthAvailable().then(setApple);
  }, []);
  return (
    <View style={styles.ways}>
      <Button kind="outline" icon={<GoogleMark />} disabled={busy !== null} busy={busy === 'google' && 'Waiting for Google'} onPress={onGoogle}>
        Continue with Google
      </Button>
      {apple ? (
        <View pointerEvents={busy ? 'none' : 'auto'} style={busy ? styles.off : null}>
          <AppleAuthentication.AppleAuthenticationButton
            buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
            buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
            cornerRadius={radius.control}
            style={styles.apple}
            onPress={onApple}
          />
        </View>
      ) : null}
      <View style={styles.or}>
        <View style={styles.rule} />
        <Body>or use your email</Body>
        <View style={styles.rule} />
      </View>
    </View>
  );
}

export function TermsNote({ action }: { action: string }) {
  return (
    <Small>
      By {action} you agree to our{' '}
      <TextLink style={styles.small} onPress={() => router.push('/terms')}>
        terms
      </TextLink>{' '}
      and{' '}
      <TextLink style={styles.small} onPress={() => router.push('/privacy')}>
        privacy policy
      </TextLink>
      .
    </Small>
  );
}

/** The question at the bottom, and the way to the other screen. */
export function Switcher({ question, answer, onPress }: { question: string; answer: string; onPress: () => void }) {
  return (
    <View style={styles.switcher}>
      <Body>{question}</Body>
      <TextLink onPress={onPress} style={styles.answer}>
        {answer}
      </TextLink>
    </View>
  );
}

const styles = StyleSheet.create({
  ways: { gap: 12 },
  off: { opacity: 0.5 },
  apple: { width: '100%', height: TOUCH + 4 },
  or: { flexDirection: 'row', alignItems: 'center', gap: 14, marginVertical: 12 },
  rule: { flex: 1, height: 1, backgroundColor: color.line },
  small: { fontSize: 14, lineHeight: 20 },
  switcher: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 8, marginTop: 28, paddingTop: 14, borderTopWidth: 1, borderTopColor: color.line },
  answer: { paddingVertical: 12 },
});
