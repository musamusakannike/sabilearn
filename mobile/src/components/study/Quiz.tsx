import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { IconChevronLeft, IconClock } from '@tabler/icons-react-native';
import { color } from '@/theme';
import { progressApi } from '@/lib/api';
import * as haptics from '@/lib/haptics';
import type { AiHistoryItem, AiQuizQuestion } from '@/lib/types';
import AnswerReview from '@/components/app/AnswerReview';
import Button from '@/components/app/Button';
import FocusFrame from '@/components/app/FocusFrame';
import { AnswerOptions, optionState, QuestionTitle, Verdict } from '@/components/app/Question';
import Score from '@/components/app/Score';
import Screen from '@/components/app/Screen';
import { useConfirm } from '@/components/app/Sheet';
import { Body, Strong, Title } from '@/components/app/Text';

const withPage = (question: AiQuizQuestion) => [question.explanation, question.page ? `From page ${question.page} of your notes.` : ''].filter(Boolean).join('\n\n');

/** A quiz made from the student's notes. Timed ones start when the student says so. */
export default function Quiz({ quiz, questions, onClose }: { quiz: AiHistoryItem; questions: AiQuizQuestion[]; onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [finished, setFinished] = useState(false);
  const [timeRanOut, setTimeRanOut] = useState(false);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const startedAt = useRef(0);
  const [ask, dialog] = useConfirm();

  const name = quiz.title || quiz.prompt;
  const total = questions.length;
  const minutes = Number(quiz.metadata?.timeLimitMinutes) || 0;
  const instant = quiz.metadata?.feedback === 'instant';
  const question = questions[index];
  const chosen = answers[index];
  const revealed = instant && chosen !== undefined;
  const isLast = index === total - 1;
  const isRight = (position: number) => Boolean(questions[position].options[answers[position]]?.isCorrect);
  const correct = questions.filter((_, position) => isRight(position)).length;
  const percent = Math.round((correct / total) * 100);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const markIt = useCallback(() => {
    haptics.success();
    setFinished(true);
    progressApi
      .submitMcqSession({
        course: quiz.metadata?.courseId || quiz._id,
        mcqAnswered: total,
        mcqCorrect: correct,
        duration: Math.round((Date.now() - startedAt.current) / 1000),
        score: percent,
      })
      .catch(() => {});
  }, [quiz, total, correct, percent]);

  // The clock follows real time, so leaving the app does not pause it.
  const onTimeUp = useRef(markIt);
  useEffect(() => {
    onTimeUp.current = markIt;
  }, [markIt]);
  useEffect(() => {
    if (!deadline || finished) return;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left > 0) return;
      clearInterval(timer);
      setTimeRanOut(true);
      onTimeUp.current();
    }, 500);
    return () => clearInterval(timer);
  }, [deadline, finished]);

  const start = () => {
    startedAt.current = Date.now();
    setSecondsLeft(minutes * 60);
    setDeadline(Date.now() + minutes * 60_000);
  };

  const pick = (option: number) => {
    if (revealed) return;
    setAnswers((previous) => ({ ...previous, [index]: option }));
    if (!instant) return;
    if (question.options[option].isCorrect) haptics.success();
    else haptics.error();
  };

  const finish = async () => {
    const missing = total - Object.keys(answers).length;
    const sure = !missing || (await ask({ title: `${missing} question${missing === 1 ? ' is' : 's are'} not answered`, body: missing === 1 ? 'It will be marked wrong.' : 'They will be marked wrong.', yes: 'Finish anyway', no: 'Keep going' }));
    if (sure) markIt();
  };

  const leave = async () => {
    const started = Object.keys(answers).length > 0;
    if (started && !(await ask({ title: 'Leave the quiz?', body: 'Your answers so far are not kept.', yes: 'Leave', no: 'Keep going', danger: true }))) return;
    onClose();
  };

  const again = () => {
    setAnswers({});
    setFinished(false);
    setTimeRanOut(false);
    setDeadline(null);
    setIndex(0);
    startedAt.current = Date.now();
  };

  const allQuizzes = (
    <Button kind="outline" onPress={onClose}>
      All quizzes
    </Button>
  );

  if (finished) {
    return (
      <Screen>
        <Score
          title={timeRanOut ? 'Time is up' : 'Quiz finished'}
          name={name}
          percent={percent}
          actions={
            <>
              <Button onPress={again}>Try again</Button>
              {allQuizzes}
            </>
          }
        >{`${correct} of ${total} correct.`}</Score>
        <AnswerReview
          items={questions.map((item, position) => ({
            question: item.question,
            answer: item.options[answers[position]]?.text ?? '',
            correctAnswer: item.options.find((option) => option.isCorrect)?.text ?? '',
            isCorrect: isRight(position),
            explanation: withPage(item),
          }))}
        />
      </Screen>
    );
  }

  if (minutes > 0 && !deadline) {
    return (
      <Screen>
        <Title style={styles.name}>{name}</Title>
        <Body tone="strong" style={styles.rules}>{`${total} questions in ${minutes} minutes. The clock starts when you do, and we mark what you have when time ends.`}</Body>
        <View style={styles.startActions}>
          <Button onPress={start}>Start the quiz</Button>
          {allQuizzes}
        </View>
      </Screen>
    );
  }

  const low = secondsLeft <= 60;
  return (
    <>
      <FocusFrame
        title={name}
        step={index + 1}
        total={total}
        onClose={() => void leave()}
        closeLabel="Leave the quiz"
        scrollKey={index}
        tools={
          deadline ? (
            <View accessible accessibilityRole="timer" accessibilityLabel={`${Math.ceil(secondsLeft / 60)} minutes left`} style={styles.clock}>
              <IconClock size={20} color={low ? color.danger : color.ink900} />
              <Strong tone={low ? 'danger' : 'strong'} style={styles.time}>{`${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, '0')}`}</Strong>
            </View>
          ) : null
        }
        footer={
          <>
            {index > 0 ? <Button kind="outline" label="Previous question" icon={<IconChevronLeft size={24} color={color.ink900} />} onPress={() => setIndex(index - 1)} style={styles.previous} /> : null}
            <Button kind={chosen === undefined ? 'outline' : 'gold'} onPress={() => (isLast ? void finish() : setIndex(index + 1))} style={styles.next}>
              {isLast ? 'Finish quiz' : chosen === undefined ? 'Skip for now' : 'Next question'}
            </Button>
          </>
        }
      >
        <View key={index} style={styles.question}>
          <QuestionTitle text={question.question} />
          <AnswerOptions
            options={question.options.map((option, position) => ({
              key: String(position),
              text: option.text,
              state: optionState({ selected: chosen === position, correct: option.isCorrect, checked: revealed }),
              onSelect: () => pick(position),
            }))}
          />
          {revealed ? <Verdict correct={isRight(index)} answer={question.options.find((option) => option.isCorrect)?.text} explanation={withPage(question)} /> : null}
        </View>
      </FocusFrame>
      {dialog}
    </>
  );
}

const styles = StyleSheet.create({
  name: { marginTop: 24 },
  rules: { marginTop: 14 },
  startActions: { marginTop: 26, gap: 12 },
  clock: { flexDirection: 'row', alignItems: 'center', gap: 5, marginRight: 8 },
  time: { fontVariant: ['tabular-nums'] },
  question: { gap: 24 },
  previous: { width: 56, paddingHorizontal: 0 },
  next: { flex: 1 },
});
