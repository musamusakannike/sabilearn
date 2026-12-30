import React, { useMemo } from 'react';
import { Linking, Platform, StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native';
import { color as palette, font } from '@/theme';
import { fillMaths, plainTex, pullMaths, speakMath, texToHtml } from '@/lib/tex';
import MathHtml from './MathHtml';

export const MONO = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace' });

const PIECES = /`([^`]+?)`|\*\*(.+?)\*\*|\[([^\]]+)\]\((https?:[^)\s]+)\)/g;

const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

interface RichTextProps {
  text: string;
  size?: number;
  lineHeight?: number;
  color?: string;
  bold?: boolean;
  /** See MathHtml. */
  inButton?: boolean;
  style?: StyleProp<TextStyle>;
  heading?: boolean;
}

/**
 * One line of text with maths, `code`, **bold** and links: answer options, table cells, titles.
 * Not full Markdown, because an option such as "1. True" or "# id" must stay as typed.
 */
export default function RichText({ text, size = 16, lineHeight = 1.45, color = palette.ink900, bold, inButton, style, heading }: RichTextProps) {
  const drawn = useMemo(() => {
    const { text: holes, formulas } = pullMaths(text);
    const plain = formulas.map(plainTex);
    if (!plain.includes(null)) return { plain: fillMaths(holes, (index) => plain[index]!) };
    const html = escapeHtml(holes)
      .replace(/`([^`]+?)`/g, '<code>$1</code>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2">$1</a>')
      .replace(/\n/g, '<br>');
    return { html: fillMaths(html, (index) => texToHtml(formulas[index])) };
  }, [text]);

  if (drawn.html !== undefined) return <MathHtml html={drawn.html} label={speakMath(text)} size={size} lineHeight={lineHeight} color={color} bold={bold} inButton={inButton} />;

  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const match of drawn.plain.matchAll(PIECES)) {
    const [whole, code, strong, label, href] = match;
    if (match.index > last) parts.push(drawn.plain.slice(last, match.index));
    if (code) parts.push(<Text key={match.index} style={styles.code}>{code}</Text>);
    else if (strong) parts.push(<Text key={match.index} style={styles.strong}>{strong}</Text>);
    else parts.push(<Text key={match.index} accessibilityRole="link" onPress={() => void Linking.openURL(href)} style={styles.link}>{label}</Text>);
    last = match.index + whole.length;
  }
  if (last < drawn.plain.length) parts.push(drawn.plain.slice(last));
  return (
    <Text role={heading ? 'heading' : undefined} style={[{ fontFamily: bold ? font.semibold : font.text, fontSize: size, lineHeight: size * lineHeight, color }, style]}>
      {parts}
    </Text>
  );
}

const styles = StyleSheet.create({
  code: { fontFamily: MONO, fontSize: 15, backgroundColor: palette.sunken },
  strong: { fontFamily: font.semibold },
  link: { fontFamily: font.semibold, textDecorationLine: 'underline' },
});
