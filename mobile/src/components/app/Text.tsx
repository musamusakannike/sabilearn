import React from 'react';
import { Text as RNText, type TextProps as RNTextProps, type TextStyle, StyleSheet } from 'react-native';
import { color, font } from '@/theme';

export interface TextProps extends RNTextProps {
  tone?: keyof typeof TONES;
  center?: boolean;
}

const TONES = {
  strong: color.ink900,
  body: color.ink700,
  quiet: color.ink500,
  white: color.white,
  danger: color.danger,
  success: color.success,
} as const;

function make(base: TextStyle, tone: keyof typeof TONES, level?: 1 | 2 | 3) {
  return function Styled({ tone: picked = tone, center, style, ...rest }: TextProps) {
    // "heading" gives screen readers the page outline. The level only exists on the web.
    const heading = level ? ({ role: 'heading', 'aria-level': level, maxFontSizeMultiplier: 1.5 } as object) : undefined;
    return <RNText {...heading} {...rest} style={[base, { color: TONES[picked] }, center && styles.center, style]} />;
  };
}

/** One per screen. */
export const Title = make({ fontFamily: font.headlineHeavy, fontSize: 32, lineHeight: 36, letterSpacing: -0.9 }, 'strong', 1);
export const Heading = make({ fontFamily: font.headline, fontSize: 24, lineHeight: 29, letterSpacing: -0.5 }, 'strong', 2);
export const Subheading = make({ fontFamily: font.headline, fontSize: 19, lineHeight: 24, letterSpacing: -0.2 }, 'strong', 3);
export const Body = make({ fontFamily: font.text, fontSize: 16, lineHeight: 24 }, 'body');
export const Strong = make({ fontFamily: font.semibold, fontSize: 16, lineHeight: 23 }, 'strong');
export const Small = make({ fontFamily: font.text, fontSize: 14, lineHeight: 20 }, 'body');
/** Prices. The headline font has the naira sign. */
export const Price = make({ fontFamily: font.headline, fontSize: 16, lineHeight: 23 }, 'strong');

/** Words that open something, inside a sentence or on their own. */
export function TextLink({ onPress, style, tone = 'strong', ...rest }: TextProps & { onPress: () => void }) {
  return <RNText accessibilityRole="link" onPress={onPress} {...rest} style={[styles.link, { color: TONES[tone] }, style]} />;
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  link: { fontFamily: font.semibold, fontSize: 16, lineHeight: 24, textDecorationLine: 'underline' },
});
