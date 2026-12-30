import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { TopicQuiz } from '@/lib/types';
import { AnswerOptions, optionState, QuestionTitle, Verdict } from '@/components/app/Question';

export interface QuizState {
  options: TopicQuiz['options'];
  picked: number | null;
  checked: boolean;
}

/** A quick question inside a lesson. The lesson's bottom bar holds the Check answer button. */
export default function QuizStep({ quiz, state, onPick }: { quiz: TopicQuiz; state: QuizState; onPick: (index: number) => void }) {
  const { options, picked, checked } = state;
  return (
    <View style={styles.quiz}>
      <QuestionTitle text={quiz.question} />
      <AnswerOptions
        options={options.map((option, index) => ({
          key: String(index),
          text: option.text,
          state: optionState({ selected: picked === index, correct: Boolean(option.isCorrect), checked }),
          onSelect: () => onPick(index),
        }))}
      />
      {checked ? <Verdict correct={picked !== null && Boolean(options[picked]?.isCorrect)} answer={options.find((option) => option.isCorrect)?.text} explanation={quiz.explanation} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({ quiz: { gap: 24 } });
