import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Highlighter from 'react-syntax-highlighter';
import { color } from '@/theme';
import { afterTyping, nextPosition, type Direction } from '@/lib/codeTyping';
import { fileLanguage } from '@/lib/playgroundTemplates';
import { MONO } from '@/components/rich/RichText';

interface CodeNode {
  value?: string | number;
  properties?: { className?: string[] };
  children?: CodeNode[];
}

/** Our own colours: the stock themes are too faint to read on white. */
const shade = (names: string[] = []): string | undefined => {
  const kind = names.join(' ');
  if (/comment|meta/.test(kind)) return color.ink500;
  if (/string/.test(kind)) return color.success;
  if (/keyword|name|tag|selector/.test(kind)) return color.violetDark;
  if (/number|literal|built_in|attr/.test(kind)) return color.danger;
  return undefined;
};

const paint = (nodes: CodeNode[], key: string): React.ReactNode[] =>
  nodes.map((node, index) =>
    node.children ? (
      <Text key={`${key}.${index}`} style={{ color: shade(node.properties?.className) }}>
        {paint(node.children, `${key}.${index}`)}
      </Text>
    ) : (
      // Each line is a block of its own, so its line break would add an empty one.
      String(node.value ?? '').replace(/\n$/, '')
    )
  );

const isBlank = (nodes: CodeNode[]): boolean => nodes.every((node) => (node.children ? isBlank(node.children) : !String(node.value ?? '').replace(/\n$/, '')));

export interface CodeAreaHandle {
  move: (direction: Direction) => void;
}

/**
 * The editor for one file: coloured text, and on top of it a text box with see-through letters.
 * Both wrap and scroll the same way, so they must keep the same font, line height and padding.
 * Give it a new key to start again from other text.
 */
export default function CodeArea({ file, initial, onChange, ref }: { file: string; initial: string; onChange: (value: string) => void; ref?: React.Ref<CodeAreaHandle> }) {
  const input = useRef<TextInput>(null);
  const colours = useRef<ScrollView>(null);
  const cursor = useRef({ start: 0, end: 0 });
  const [text, setText] = useState(initial);
  /** Set for a moment to move the cursor. The rest of the time the keyboard is in charge of it. */
  const [target, setTarget] = useState<{ start: number; end: number }>();

  useEffect(() => {
    if (!target) return;
    const timer = setTimeout(() => setTarget(undefined), 60);
    return () => clearTimeout(timer);
  }, [target]);

  const place = (at: number) => {
    cursor.current = { start: at, end: at };
    setTarget(cursor.current);
  };

  useImperativeHandle(ref, () => ({
    move: (direction) => {
      place(nextPosition(text, cursor.current, direction));
      input.current?.focus();
    },
  }));

  const type = (value: string) => {
    const edit = afterTyping(text, value, cursor.current.start);
    setText(edit.text);
    if (edit.cursor !== null) place(edit.cursor);
    onChange(edit.text);
  };

  return (
    <View style={styles.area}>
      <ScrollView ref={colours} aria-hidden importantForAccessibility="no-hide-descendants" scrollEnabled={false} showsVerticalScrollIndicator={false} contentContainerStyle={styles.lines}>
        <Highlighter
          language={fileLanguage(file)}
          PreTag={View}
          CodeTag={View}
          useInlineStyles
          style={{ hljs: {} }}
          renderer={({ rows }: { rows: CodeNode[] }) =>
            rows.map((row, index) => (
              <View key={index}>
                <Text maxFontSizeMultiplier={1.3} style={styles.number}>
                  {index + 1}
                </Text>
                <Text maxFontSizeMultiplier={1.6} style={styles.code}>
                  {isBlank([row]) ? ' ' : paint([row], String(index))}
                </Text>
              </View>
            ))
          }
        >
          {text}
        </Highlighter>
      </ScrollView>
      <TextInput
        ref={input}
        accessibilityLabel={`Code in ${file}`}
        value={text}
        onChangeText={type}
        selection={target}
        onSelectionChange={(event) => {
          cursor.current = event.nativeEvent.selection;
        }}
        onScroll={(event) => colours.current?.scrollTo({ y: event.nativeEvent.contentOffset.y, animated: false })}
        multiline
        maxFontSizeMultiplier={1.6}
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect={false}
        spellCheck={false}
        smartInsertDelete={false}
        keyboardType="ascii-capable"
        cursorColor={color.violet}
        selectionColor={color.violet}
        style={[styles.code, styles.input]}
      />
    </View>
  );
}

const TOP = 12;
const MARGIN = 38;

const styles = StyleSheet.create({
  area: { flex: 1, backgroundColor: color.card, overflow: 'hidden' },
  // Room under the last line, so the coloured text can scroll at least as far as the text box.
  lines: { paddingTop: TOP, paddingBottom: 400 },
  number: { position: 'absolute', left: 0, top: 0, width: MARGIN - 10, textAlign: 'right', fontFamily: MONO, fontSize: 12, lineHeight: 22, color: color.ink500 },
  code: { paddingLeft: MARGIN, paddingRight: 12, fontFamily: MONO, fontSize: 14, lineHeight: 22, color: color.ink900 },
  input: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    paddingTop: TOP,
    paddingBottom: TOP,
    textAlignVertical: 'top',
    color: 'transparent',
    // Browsers only: the cursor would be see-through too, and a scroll bar would make the lines shorter.
    ...({ caretColor: color.violet, outlineStyle: 'none', scrollbarWidth: 'none' } as object),
  },
});
