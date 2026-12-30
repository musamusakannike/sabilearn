import React from 'react';
import { StyleSheet, View } from 'react-native';
import { IconCheck, IconX } from '@tabler/icons-react-native';
import { color } from '@/theme';
import RichText from '@/components/rich/RichText';
import { RichBlock } from './Question';
import { Heading, Small } from './Text';

export interface ReviewItem {
  question: string;
  answer: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanation?: string;
}

const INSET = 40;

/** Every question after a test or quiz, with what was right and why. */
export default function AnswerReview({ items, title = 'Your answers' }: { items: ReviewItem[]; title?: string }) {
  return (
    <View style={styles.section}>
      <Heading>{title}</Heading>
      <View style={styles.list}>
        {items.map((item, index) => (
          <View key={index} style={styles.item}>
            <View accessible accessibilityRole="image" accessibilityLabel={item.isCorrect ? 'Correct' : 'Wrong'} style={styles.mark}>
              {item.isCorrect ? <IconCheck size={24} strokeWidth={3} color={color.success} /> : <IconX size={24} strokeWidth={3} color={color.danger} />}
            </View>
            <View style={styles.words}>
              <RichBlock text={item.question} size={17} bold inset={INSET} />
              <View>
                <Small>You answered</Small>
                <RichText text={item.answer || 'Nothing'} bold />
              </View>
              {!item.isCorrect ? (
                <View>
                  <Small>The answer is</Small>
                  <RichText text={item.correctAnswer} bold />
                </View>
              ) : null}
              {item.explanation ? <RichBlock text={item.explanation} tone={color.ink700} inset={INSET} /> : null}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 48 },
  list: { marginTop: 14, borderTopWidth: 2, borderTopColor: color.ink900 },
  item: { flexDirection: 'row', gap: 12, paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: color.line },
  mark: { width: 28 },
  words: { flex: 1, minWidth: 0, gap: 12 },
});
