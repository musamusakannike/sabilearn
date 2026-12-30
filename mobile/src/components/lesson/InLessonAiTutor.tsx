import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { IconMessageQuestion } from '@tabler/icons-react-native';
import { color, radius } from '@/theme';
import { streamAi, type ExplainLessonParams } from '@/lib/api';
import { errorMessage } from '@/lib/person';
import Button from '@/components/app/Button';
import Field from '@/components/app/Field';
import IconButton from '@/components/app/IconButton';
import Sheet from '@/components/app/Sheet';
import { Problem } from '@/components/app/States';
import { Small, Strong } from '@/components/app/Text';
import Markdown from '@/components/rich/Markdown';

type Mode = ExplainLessonParams['mode'];

/** Help with the step on screen: a simpler version, an everyday comparison, or the student's own question. */
export default function InLessonAiTutor({ topicTitle, stepTitle, stepContent }: { topicTitle: string; stepTitle?: string; stepContent: string }) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [asked, setAsked] = useState('');
  const [answer, setAnswer] = useState('');
  const [writing, setWriting] = useState(false);
  const [error, setError] = useState('');
  const last = useRef<{ mode: Mode; question?: string } | null>(null);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => () => controller.current?.abort(), []);

  const ask = async (mode: Mode, label: string, custom?: string) => {
    controller.current?.abort();
    const current = new AbortController();
    controller.current = current;
    last.current = { mode, question: custom };
    setAsked(label);
    setError('');
    setAnswer('');
    setWriting(true);
    try {
      await streamAi(
        '/ai/explain',
        { mode, topicTitle, stepTitle, stepContent, question: custom },
        (chunk) => {
          if (controller.current === current) setAnswer((text) => text + chunk);
        },
        current.signal
      );
    } catch (reason) {
      if (!current.signal.aborted) setError(errorMessage(reason, 'The answer did not come through. Please try again.'));
    } finally {
      if (controller.current === current) setWriting(false);
    }
  };

  const close = () => {
    controller.current?.abort();
    setWriting(false);
    setOpen(false);
  };

  const submit = () => {
    const text = question.trim();
    if (!text || writing) return;
    setQuestion('');
    void ask('custom', text, text);
  };

  return (
    <>
      <IconButton label="Get help with this step" onPress={() => setOpen(true)}>
        <IconMessageQuestion size={26} color={color.ink900} />
      </IconButton>
      <Sheet
        open={open}
        onClose={close}
        title="Help with this step"
        footer={
          <View style={styles.own}>
            <View style={styles.field}>
              <Field label="Ask your own question" value={question} onChangeText={setQuestion} returnKeyType="send" onSubmitEditing={submit} />
            </View>
            <Button onPress={submit} disabled={!question.trim() || writing}>
              Ask
            </Button>
          </View>
        }
      >
        <Small numberOfLines={2}>{stepTitle || topicTitle}</Small>
        <View style={styles.ways}>
          <Button kind="outline" disabled={writing} onPress={() => void ask('eli5', 'Explain it more simply')}>
            Explain it more simply
          </Button>
          <Button kind="outline" disabled={writing} onPress={() => void ask('analogy', 'Compare it to everyday life')}>
            Compare it to everyday life
          </Button>
        </View>
        {asked ? (
          <View style={styles.answer}>
            <View style={styles.asked}>
              <Strong>{asked}</Strong>
            </View>
            {answer ? (
              <Markdown>{answer}</Markdown>
            ) : null}
            {error ? (
              <>
                <Problem>{error}</Problem>
                <Button kind="outline" onPress={() => last.current && void ask(last.current.mode, asked, last.current.question)}>
                  Try again
                </Button>
              </>
            ) : (
              <Small accessibilityLiveRegion="polite">{writing ? 'Writing' : 'AI can be wrong. Check anything important against the lesson.'}</Small>
            )}
          </View>
        ) : null}
      </Sheet>
    </>
  );
}

const styles = StyleSheet.create({
  ways: { gap: 10, marginTop: 14 },
  answer: { marginTop: 24, gap: 16 },
  asked: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: radius.control, backgroundColor: color.violetSoft },
  own: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, paddingTop: 12, borderTopWidth: 1, borderTopColor: color.line },
  field: { flex: 1 },
});
