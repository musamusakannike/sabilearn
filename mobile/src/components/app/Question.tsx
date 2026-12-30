import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { IconCheck, IconX } from '@tabler/icons-react-native';
import { color, font, radius } from '@/theme';
import * as haptics from '@/lib/haptics';
import { speakMath } from '@/lib/tex';
import Markdown from '@/components/rich/Markdown';
import RichText from '@/components/rich/RichText';
import { LizardNod } from './Lizard';
import { Body, Strong, Subheading } from './Text';

export type OptionState = 'idle' | 'selected' | 'correct' | 'wrong' | 'other';

export function optionState({ selected, correct, checked }: { selected: boolean; correct: boolean; checked: boolean }): OptionState {
  if (!checked) return selected ? 'selected' : 'idle';
  if (correct) return 'correct';
  return selected ? 'wrong' : 'other';
}

const LOOK: Record<OptionState, { backgroundColor: string; borderColor: string }> = {
  idle: { backgroundColor: color.card, borderColor: color.ink500 },
  selected: { backgroundColor: color.violetSoft, borderColor: color.violet },
  correct: { backgroundColor: color.successSoft, borderColor: color.success },
  wrong: { backgroundColor: color.dangerSoft, borderColor: color.danger },
  other: { backgroundColor: 'transparent', borderColor: color.line },
};

/** A question or explanation. Longer ones may hold code samples or lists, which need full Markdown. */
export function RichBlock({ text, size = 16, bold, tone = color.ink900, heading, inset }: { text: string; size?: number; bold?: boolean; tone?: string; heading?: boolean; inset?: number }) {
  return text.includes('\n') ? <Markdown size={size} inset={inset}>{text}</Markdown> : <RichText text={text} size={size} bold={bold} color={tone} heading={heading} />;
}

export const QuestionTitle = ({ text }: { text: string }) => <RichBlock text={text} size={21} bold heading />;

/** One set of answers, used by lessons, chapter tests and every quiz. */
export function AnswerOptions({ options }: { options: { key: string; text: string; state: OptionState; onSelect: () => void }[] }) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Answers" style={styles.options}>
      {options.map((option, index) => {
        const { state } = option;
        const checked = state === 'correct' || state === 'wrong' || state === 'other';
        const note = state === 'correct' ? '. Correct answer' : state === 'wrong' ? '. Your answer' : '';
        return (
          <Pressable
            key={option.key}
            accessibilityRole="radio"
            accessibilityLabel={`${String.fromCharCode(65 + index)}. ${speakMath(option.text)}${note}`}
            accessibilityState={{ checked: state === 'selected' || state === 'wrong', disabled: checked }}
            aria-checked={state === 'selected' || state === 'wrong'}
            disabled={checked}
            onPress={() => {
              haptics.selection();
              option.onSelect();
            }}
            style={[styles.option, LOOK[state]]}
          >
            <Strong style={styles.letter}>{String.fromCharCode(65 + index)}</Strong>
            <View pointerEvents="none" style={styles.text}>
              <RichText text={option.text} size={17} inButton />
            </View>
            {state === 'correct' ? <IconCheck size={24} strokeWidth={3} color={color.success} /> : state === 'wrong' ? <IconX size={24} strokeWidth={3} color={color.danger} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

/** What happened and why. The lizard nods for a right answer. */
export function Verdict({ correct, answer, explanation }: { correct: boolean; answer?: string; explanation?: string }) {
  return (
    <View accessibilityLiveRegion="polite" style={[styles.verdict, correct && styles.right]}>
      <View style={correct && styles.besideLizard}>
        <Subheading>{correct ? 'Correct' : 'Not quite'}</Subheading>
        {!correct && answer ? (
          <View style={styles.answer}>
            <Body tone="strong">The answer is</Body>
            <RichText text={answer} bold />
          </View>
        ) : null}
      </View>
      {explanation ? <RichBlock text={explanation} inset={36} /> : null}
      {correct ? (
        <View pointerEvents="none" style={styles.lizard}>
          <LizardNod width={70} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  options: { gap: 12 },
  option: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 12, borderWidth: 2, borderRadius: radius.control },
  letter: { minWidth: 16, fontFamily: font.headline, fontSize: 17 },
  text: { flex: 1, minWidth: 0 },
  verdict: { gap: 8, overflow: 'hidden', padding: 18, borderRadius: radius.panel, backgroundColor: color.sunken },
  right: { backgroundColor: color.successSoft },
  besideLizard: { minHeight: 56, paddingRight: 84, justifyContent: 'center' },
  answer: { marginTop: 4 },
  lizard: { position: 'absolute', right: 12, top: 4 },
});
