import React, { useRef, useState } from 'react';
import { Keyboard, StyleSheet, View, type ScrollView } from 'react-native';
import { TOUCH } from '@/theme';
import Button from '@/components/app/Button';
import Screen from '@/components/app/Screen';
import { TextLink } from '@/components/app/Text';
import { NotesField, ToolAllowance, ToolAnswer, ToolHistory } from '@/components/study/ToolParts';
import { useStudyTool } from '@/components/study/useStudyTool';

export default function AskScreen() {
  const tool = useStudyTool('qa');
  const [question, setQuestion] = useState('');
  const [notes, setNotes] = useState('');
  const [withNotes, setWithNotes] = useState(false);
  const page = useRef<ScrollView>(null);
  const jump = useRef(false);
  const context = withNotes ? notes : '';
  const ready = question.trim().length > 0 && question.length <= tool.maxQuestion && context.length <= tool.maxNotes && !tool.usedUp;

  return (
    <Screen title="Ask a question" lede="Get an explanation of anything you are studying." back="/(tabs)" scrollRef={page}>
      <View style={styles.form}>
        <NotesField label="Your question" value={question} onChange={setQuestion} max={tool.maxQuestion} />
        {withNotes ? <NotesField label="Paste the notes to use" value={notes} onChange={setNotes} max={tool.maxNotes} tall /> : null}
        <TextLink accessibilityRole="button" onPress={() => setWithNotes(!withNotes)} style={styles.link}>
          {withNotes ? 'Answer without my notes' : 'Answer from my notes'}
        </TextLink>
        <Button
          disabled={!ready}
          busy={tool.writing && 'Answering'}
          onPress={() => {
            Keyboard.dismiss();
            jump.current = true;
            void tool.run(question.trim(), context.trim());
          }}
        >
          Ask
        </Button>
        <ToolAllowance allowance={tool.allowance} />
      </View>
      <ToolAnswer
        key={tool.prompt}
        tool={tool}
        title={tool.prompt}
        onLayout={(event) => {
          if (jump.current) page.current?.scrollTo({ y: event.nativeEvent.layout.y - 12, animated: true });
          jump.current = false;
        }}
      />
      <ToolHistory tool={tool} title="Earlier questions" onOpen={() => (jump.current = true)} />
    </Screen>
  );
}

const styles = StyleSheet.create({ form: { gap: 14 }, link: { minHeight: TOUCH, paddingTop: 12, alignSelf: 'flex-start' } });
