import React, { useCallback, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { color, radius, TOUCH } from '@/theme';
import type { TopicExercise } from '@/lib/types';
import Button from '@/components/app/Button';
import { Body, Strong, Subheading, TextLink } from '@/components/app/Text';
import CodeBlock from '@/components/rich/CodeBlock';
import HtmlFrame, { type HtmlFrameHandle } from '@/components/rich/HtmlFrame';
import Markdown from '@/components/rich/Markdown';
import { MONO } from '@/components/rich/RichText';

/** Write and run Python inside a lesson. Other languages can be read but not run here. */
export default function ExerciseRunner({ exercise }: { exercise: TopicExercise }) {
  const frame = useRef<HtmlFrameHandle>(null);
  const [ready, setReady] = useState(false);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<{ stdout: string; ok: boolean } | null>(null);
  const [solved, setSolved] = useState(false);

  const language = exercise.language || 'python';
  const expected = (exercise.expectedOutput || '').trim();
  const solution = (exercise.solution || '').trim();
  const passed = result && expected ? result.stdout.trim().includes(expected) : null;
  const starter = exercise.starterCode;

  const onMessage = useCallback(
    (message: Record<string, unknown>) => {
      if (message.type === 'ready') {
        setReady(true);
        frame.current?.send({ type: 'init', code: starter });
      } else if (message.type === 'result') {
        setRunning(false);
        setResult({ stdout: String(message.stdout ?? ''), ok: Boolean(message.ok) });
      }
    },
    [starter]
  );

  const run = () => {
    setRunning(true);
    setResult(null);
    frame.current?.send({ type: 'run' });
  };

  return (
    <View style={styles.exercise}>
      {exercise.instructions ? <Markdown>{exercise.instructions}</Markdown> : null}

      {expected ? (
        <View>
          <Subheading>Your code should print</Subheading>
          <ScrollView horizontal style={styles.expected} contentContainerStyle={styles.expectedInside}>
            <Body tone="strong" style={styles.mono}>
              {expected}
            </Body>
          </ScrollView>
        </View>
      ) : null}

      {language === 'python' ? (
        <View style={styles.editorPart}>
          <View style={styles.editor}>
            <HtmlFrame ref={frame} title="Python editor and output" page={require('../../../assets/playground/exercise.html')} onMessage={onMessage} />
          </View>
          <Button kind="ink" disabled={!ready} busy={running && 'Running'} onPress={run}>
            {ready ? 'Run code' : 'Loading the editor'}
          </Button>
          <View accessibilityLiveRegion="polite">
            {passed === true ? (
              <Strong tone="success">That matches the expected output.</Strong>
            ) : passed === false ? (
              <Strong tone="danger">The output does not match yet. Compare it with the expected output above.</Strong>
            ) : result && !result.ok ? (
              <Strong tone="danger">Your code stopped with an error. The message is in the output.</Strong>
            ) : null}
          </View>
        </View>
      ) : (
        <View style={styles.editorPart}>
          <CodeBlock code={starter || ''} language={language} />
          <Body>Only Python runs inside lessons. Try this one on a computer.</Body>
        </View>
      )}

      {solution ? (
        <View style={styles.solution}>
          <TextLink accessibilityRole="button" onPress={() => setSolved(!solved)} style={styles.link}>
            {solved ? 'Hide the solution' : 'Show a solution'}
          </TextLink>
          {solved ? <CodeBlock code={solution} language={language} /> : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  exercise: { gap: 24 },
  expected: { marginTop: 10, borderRadius: radius.panel, backgroundColor: color.sunken },
  expectedInside: { padding: 16 },
  mono: { fontFamily: MONO, fontSize: 15, lineHeight: 23 },
  editorPart: { gap: 12 },
  editor: { height: 420, overflow: 'hidden', borderWidth: 1, borderColor: color.line, borderRadius: radius.panel, backgroundColor: color.card },
  solution: { borderTopWidth: 1, borderTopColor: color.line },
  link: { minHeight: TOUCH, paddingTop: 13 },
});
