import React, { useState } from 'react';
import { Platform, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import Highlighter from 'react-syntax-highlighter';
import { atomOneDark } from 'react-syntax-highlighter/dist/cjs/styles/hljs';
import { color, font, radius, TOUCH } from '@/theme';
import * as haptics from '@/lib/haptics';
import { MONO } from './RichText';

interface CodeNode {
  value?: string;
  properties?: { className?: string[] };
  children?: CodeNode[];
}

const WEB = Platform.OS === 'web';
const theme = atomOneDark as Record<string, { color?: string }>;

/** Comments in the stock theme are too faint to read on ink. */
const shade = (names: string[] = []) => (names.some((name) => /comment|quote/.test(name)) ? color.ink300 : names.map((name) => theme[name]?.color).find(Boolean));

const paint = (nodes: CodeNode[], key = ''): React.ReactNode[] =>
  nodes.map((node, index) =>
    node.children ? (
      <Text key={`${key}${index}`} style={{ color: shade(node.properties?.className) }}>
        {paint(node.children, `${key}${index}.`)}
      </Text>
    ) : (
      node.value
    )
  );

/** Code on an ink block. Scrolls sideways inside itself, never the page. */
export default function CodeBlock({ code, language }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false);
  const name = language?.toLowerCase().trim() || 'text';

  // Phones have no clipboard in this app, but their share sheet has a Copy button.
  const take = async () => {
    haptics.light();
    try {
      if (!WEB) return void (await Share.share({ message: code }));
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <View style={styles.block}>
      <View style={styles.bar}>
        <Text style={styles.name}>{name}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={WEB ? 'Copy the code' : 'Copy or share the code'} onPress={() => void take()} style={styles.copy}>
          <Text style={styles.copyText}>{WEB ? (copied ? 'Copied' : 'Copy') : 'Share'}</Text>
        </Pressable>
      </View>
      <ScrollView horizontal contentContainerStyle={styles.code}>
        <Highlighter
          language={name}
          PreTag={View}
          CodeTag={View}
          useInlineStyles
          // Without this key the library paints its own white background.
          style={{ hljs: {} }}
          renderer={({ rows }: { rows: CodeNode[] }) => (
            <Text selectable style={styles.text}>
              {paint(rows)}
            </Text>
          )}
        >
          {code.replace(/\n$/, '')}
        </Highlighter>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { width: '100%', borderRadius: radius.panel, overflow: 'hidden', backgroundColor: color.ink900 },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 16 },
  name: { fontFamily: font.text, fontSize: 14, color: color.white },
  copy: { minHeight: TOUCH, minWidth: 72, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  copyText: { fontFamily: font.semibold, fontSize: 14, color: color.white },
  code: { paddingHorizontal: 16, paddingTop: 2, paddingBottom: 18 },
  text: { fontFamily: MONO, fontSize: 14, lineHeight: 22, color: color.white },
});
