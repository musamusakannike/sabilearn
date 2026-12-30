import React, { useState } from 'react';
import { Platform, Pressable, Share, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { router } from 'expo-router';
import { IconTrash } from '@tabler/icons-react-native';
import { color, font, TOUCH } from '@/theme';
import type { StudyToolAllowance } from '@/lib/api';
import { formatDate } from '@/lib/time';
import type { AiHistoryItem } from '@/lib/types';
import Button from '@/components/app/Button';
import Field from '@/components/app/Field';
import IconButton from '@/components/app/IconButton';
import { useConfirm } from '@/components/app/Sheet';
import { Problem } from '@/components/app/States';
import { Body, Heading, Small, Strong, TextLink } from '@/components/app/Text';
import Markdown from '@/components/rich/Markdown';
import { withCommas } from '@/components/home/WeekBoard';
import type { useStudyTool } from './useStudyTool';

type Tool = ReturnType<typeof useStudyTool>;

export function ToolAllowance({ allowance }: { allowance: StudyToolAllowance | null }) {
  if (!allowance) return null;
  const { remaining, limit, isSubscribed } = allowance;
  return (
    <View>
      <Body tone={remaining === 0 ? 'danger' : 'body'}>
        {remaining === 0 ? `You have used all ${limit} for today. You get more tomorrow.` : `${remaining} of ${limit} left today, shared by Summarise and Ask.`}
      </Body>
      {!isSubscribed ? (
        <TextLink onPress={() => router.push('/subscribe')} style={styles.link}>
          Get 50 a day
        </TextLink>
      ) : null}
    </View>
  );
}

/** Long text with a count that appears only when it is close to the limit. */
export function NotesField({ label, value, onChange, max, tall }: { label: string; value: string; onChange: (value: string) => void; max: number; tall?: boolean }) {
  const count = `${withCommas(value.length)} of ${withCommas(max)} characters`;
  const over = value.length > max;
  return (
    <View style={styles.field}>
      <Field label={label} value={value} onChangeText={onChange} multiline error={over ? `${count}. Remove some to continue.` : undefined} style={tall ? styles.tall : styles.short} />
      {!over && value.length > max * 0.8 ? <Small>{count}</Small> : null}
    </View>
  );
}

export function ToolAnswer({ tool, title, onLayout }: { tool: Tool; title: string; onLayout?: (event: LayoutChangeEvent) => void }) {
  const { answer, writing, error } = tool;
  const [copied, setCopied] = useState(false);
  const web = Platform.OS === 'web';
  if (!answer && !writing && !error) return null;

  const take = async () => {
    try {
      if (!web) return void (await Share.share({ message: answer }));
      await navigator.clipboard.writeText(answer);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <View onLayout={onLayout} style={styles.answer}>
      <Heading>{title}</Heading>
      {answer ? <Markdown>{answer}</Markdown> : null}
      <Problem>{error}</Problem>
      {!error ? (
        <Small accessibilityLiveRegion="polite">{writing ? 'Writing' : 'AI can be wrong. Check anything important against your notes.'}</Small>
      ) : null}
      {!writing && !error ? (
        <Button kind="outline" onPress={() => void take()}>
          {web ? (copied ? 'Copied' : 'Copy the text') : 'Copy or share'}
        </Button>
      ) : null}
    </View>
  );
}

const firstLine = (item: AiHistoryItem) => item.prompt.trim().split('\n')[0].slice(0, 160);

export function ToolHistory({ tool, title, onOpen }: { tool: Tool; title: string; onOpen: () => void }) {
  const [ask, dialog] = useConfirm();
  const [problem, setProblem] = useState('');
  if (!tool.history.length) return null;

  const remove = async (item: AiHistoryItem) => {
    if (!(await ask({ title: 'Delete this?', body: firstLine(item), yes: 'Delete', danger: true }))) return;
    setProblem('');
    tool.remove(item._id).catch(() => setProblem('It was not deleted. Please try again.'));
  };

  return (
    <View style={styles.history}>
      <Heading>{title}</Heading>
      <Problem>{problem}</Problem>
      <View style={styles.list}>
        {tool.history.map((item) => (
          <View key={item._id} style={styles.row}>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                tool.open(item);
                onOpen();
              }}
              style={styles.words}
            >
              <Strong numberOfLines={1}>{firstLine(item)}</Strong>
              <Small>{formatDate(item.createdAt)}</Small>
            </Pressable>
            <IconButton label={`Delete: ${firstLine(item)}`} onPress={() => void remove(item)}>
              <IconTrash size={22} color={color.ink700} />
            </IconButton>
          </View>
        ))}
      </View>
      {dialog}
    </View>
  );
}

const styles = StyleSheet.create({
  link: { fontFamily: font.semibold, minHeight: TOUCH, paddingTop: 12, alignSelf: 'flex-start' },
  field: { gap: 6 },
  tall: { minHeight: 200, maxHeight: 320 },
  short: { minHeight: 96, maxHeight: 220 },
  answer: { marginTop: 36, paddingTop: 22, borderTopWidth: 2, borderTopColor: color.ink900, gap: 18 },
  history: { marginTop: 48, gap: 12 },
  list: { borderTopWidth: 1, borderTopColor: color.line },
  row: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: color.line },
  words: { flex: 1, minWidth: 0, minHeight: 60, justifyContent: 'center', paddingVertical: 10 },
});
