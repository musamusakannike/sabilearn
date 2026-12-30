import React, { useRef, useState } from 'react';
import { Keyboard, StyleSheet, View, type ScrollView } from 'react-native';
import Button from '@/components/app/Button';
import Screen from '@/components/app/Screen';
import { NotesField, ToolAllowance, ToolAnswer, ToolHistory } from '@/components/study/ToolParts';
import { useStudyTool } from '@/components/study/useStudyTool';

export default function SummariseScreen() {
  const tool = useStudyTool('summarize');
  const [text, setText] = useState('');
  const page = useRef<ScrollView>(null);
  const jump = useRef(false);
  const ready = text.trim().length > 0 && text.length <= tool.maxNotes && !tool.usedUp;

  return (
    <Screen title="Summarise notes" lede="Paste a long passage and get the main points." back="/(tabs)" scrollRef={page}>
      <View style={styles.form}>
        <NotesField label="Your text" value={text} onChange={setText} max={tool.maxNotes} tall />
        <Button
          disabled={!ready}
          busy={tool.writing && 'Summarising'}
          onPress={() => {
            Keyboard.dismiss();
            jump.current = true;
            void tool.run(text.trim());
          }}
        >
          Summarise
        </Button>
        <ToolAllowance allowance={tool.allowance} />
      </View>
      <ToolAnswer
        key={tool.prompt}
        tool={tool}
        title="Main points"
        onLayout={(event) => {
          if (jump.current) page.current?.scrollTo({ y: event.nativeEvent.layout.y - 12, animated: true });
          jump.current = false;
        }}
      />
      <ToolHistory tool={tool} title="Earlier summaries" onOpen={() => (jump.current = true)} />
    </Screen>
  );
}

const styles = StyleSheet.create({ form: { gap: 14 } });
