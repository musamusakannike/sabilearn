import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { AssessmentProgress, Exercise } from '@/lib/types';
import AnswerReview from '@/components/app/AnswerReview';
import Button from '@/components/app/Button';
import Celebrate from '@/components/app/Celebrate';
import Field from '@/components/app/Field';
import FocusFrame from '@/components/app/FocusFrame';
import { AnswerOptions, optionState, QuestionTitle, Verdict } from '@/components/app/Question';
import Score from '@/components/app/Score';
import Screen from '@/components/app/Screen';
import { useConfirm } from '@/components/app/Sheet';
import { Problem } from '@/components/app/States';
import { useAssessment } from './useAssessment';

interface ChapterTestProps {
  exercise: Exercise;
  courseId: string;
  chapterId: string;
  title: string;
  saved?: AssessmentProgress | null;
  onClose: () => void;
}

export default function ChapterTest({ exercise, courseId, chapterId, title, saved, onClose }: ChapterTestProps) {
  const test = useAssessment({ exercise, courseId, chapterId, saved });
  const [confirm, dialog] = useConfirm();
  const { question, checked, index, total, result } = test;

  const leave = async () => {
    if (test.hasAnswers) {
      const kept = await test.save().then(
        () => true,
        () => false
      );
      const sure = await confirm(
        kept
          ? { title: 'Leave the test?', body: 'Your answers are saved. You can carry on from this question later.', yes: 'Leave', no: 'Keep going' }
          : { title: 'Your latest answer is not saved', body: 'We could not reach the server. If you leave now, you may have to answer this question again.', yes: 'Leave anyway', no: 'Stay', danger: true }
      );
      if (!sure) return;
    }
    onClose();
  };

  if (result) {
    const correct = test.questions.filter((_, position) => test.isCorrectAt(position)).length;
    const xp =
      result.earnedXp > 0
        ? ` You earned ${result.earnedXp} XP.`
        : result.alreadyRewarded
          ? ' You already earned the XP for this test, so this one was practice.'
          : result.isPassed
            ? ''
            : ` You need 50% to pass and earn up to ${test.totalXp} XP.`;
    const back = (
      <Button key="back" kind={result.isPassed ? 'gold' : 'outline'} onPress={onClose}>
        Back to the course
      </Button>
    );
    const again = (
      <Button key="again" kind={result.isPassed ? 'outline' : 'gold'} onPress={test.retake}>
        Take it again
      </Button>
    );
    return (
      <View style={styles.fill}>
        <Screen>
          <Score
            title={result.isPassed ? 'You passed' : 'Not a pass yet'}
            name={title}
            percent={result.scorePercent}
            actions={result.isPassed ? [back, again] : [again, back]}
          >{`${correct} of ${total} correct.${xp}${result.queued ? ' It is saved on this device and goes to your account when you are back online.' : ''}`}</Score>
          <AnswerReview
            items={test.questions.map((item, position) => ({
              question: item.question,
              answer: test.answers[position] || '',
              correctAnswer: item.correctAnswer,
              isCorrect: test.isCorrectAt(position),
              explanation: item.explanation,
            }))}
          />
        </Screen>
        {result.isPassed ? <Celebrate /> : null}
      </View>
    );
  }

  return (
    <>
      <FocusFrame
        title={title}
        step={index + 1}
        total={total}
        onClose={() => void leave()}
        closeLabel="Leave the test"
        scrollKey={index}
        footer={
          checked ? (
            <Button busy={test.submitting && 'Marking your test'} onPress={() => void test.next()} style={styles.fill}>
              {test.isLast ? 'Finish test' : 'Next question'}
            </Button>
          ) : (
            <Button kind="ink" disabled={!test.answer.trim()} onPress={test.check} style={styles.fill}>
              Check answer
            </Button>
          )
        }
      >
        <View key={index} style={styles.question}>
          <QuestionTitle text={question.question} />
          {question.type === 'mcq' ? (
            <AnswerOptions
              options={(question.options || []).map((option) => ({
                key: option,
                text: option,
                state: optionState({ selected: test.answer === option, correct: option === question.correctAnswer, checked }),
                onSelect: () => test.pick(option),
              }))}
            />
          ) : (
            <Field label="Your answer" value={test.answer} editable={!checked} onChangeText={test.type} onSubmitEditing={test.check} autoCapitalize="none" autoCorrect={false} autoComplete="off" returnKeyType="done" />
          )}
          {checked ? <Verdict correct={test.isCorrect} answer={question.correctAnswer} explanation={question.explanation} /> : null}
          <Problem>{test.submitFailed ? 'Your test was not submitted. Check your connection, then press Finish test again. Your answers are still here.' : null}</Problem>
        </View>
      </FocusFrame>
      {dialog}
    </>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 }, question: { gap: 24 } });
