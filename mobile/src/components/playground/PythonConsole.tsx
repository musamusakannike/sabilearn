import React, { useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { color, font, TOUCH } from '@/theme';
import { MONO } from '@/components/rich/RichText';

export interface PythonOutput {
  stdout: string;
  stderr: string;
}

const WEB = Platform.OS === 'web';

export default function PythonConsole({ output, status }: { output: PythonOutput | null; status: string }) {
  const box = useRef<ScrollView>(null);
  const [copied, setCopied] = useState(false);
  const text = output ? [output.stdout, output.stderr].filter(Boolean).join('\n') : '';

  // Phones have no clipboard in this app, but their share sheet has a Copy button.
  const take = async () => {
    try {
      if (!WEB) return void (await Share.share({ message: text }));
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <View style={styles.fill}>
      <View style={styles.bar}>
        <Text accessibilityLiveRegion="polite" style={styles.status}>
          {status || 'Output'}
        </Text>
        {text ? (
          <Pressable accessibilityRole="button" accessibilityLabel={WEB ? 'Copy the output' : 'Copy or share the output'} onPress={() => void take()} style={styles.take}>
            <Text style={styles.status}>{WEB ? (copied ? 'Copied' : 'Copy') : 'Share'}</Text>
          </Pressable>
        ) : null}
      </View>
      <ScrollView ref={box} accessibilityLabel="Program output" onContentSizeChange={() => box.current?.scrollToEnd({ animated: false })} contentContainerStyle={styles.lines}>
        {text ? (
          <>
            {output?.stdout ? (
              <Text selectable style={styles.line}>
                {output.stdout}
              </Text>
            ) : null}
            {output?.stderr ? (
              <Text selectable style={[styles.line, styles.error]}>
                {output.stderr}
              </Text>
            ) : null}
          </>
        ) : (
          <Text style={styles.note}>{output ? 'The program finished and printed nothing.' : 'Run your code to see what it prints.'}</Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: color.ink900 },
  bar: { minHeight: TOUCH, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 16, borderBottomWidth: 1, borderBottomColor: color.ink700 },
  status: { fontFamily: font.semibold, fontSize: 16, color: color.white },
  take: { minHeight: TOUCH, minWidth: 72, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  lines: { padding: 16, gap: 8 },
  line: { fontFamily: MONO, fontSize: 14, lineHeight: 22, color: color.white },
  error: { color: color.gold },
  note: { fontFamily: font.text, fontSize: 16, lineHeight: 24, color: color.white },
});
