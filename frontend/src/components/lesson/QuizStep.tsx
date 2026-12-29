'use client';

import React, { useState } from 'react';
import { TopicQuiz } from '@/lib/types';
import { AnswerOptions, optionState, QuestionTitle, Verdict } from '@/components/app/Question';
import { shuffle } from '@/lib/shuffle';

interface QuizStepProps {
  quiz: TopicQuiz;
  /** The lesson's bottom bar holds the Check answer button, which submits this form. */
  formId: string;
  onPicked: () => void;
  onAnswered: () => void;
  headingRef?: React.Ref<HTMLHeadingElement>;
}

/** A quick question inside a lesson. */
export default function QuizStep({ quiz, formId, onPicked, onAnswered, headingRef }: QuizStepProps) {
  const [options] = useState(() => shuffle(quiz.options ?? []));
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const isCorrect = selected !== null && Boolean(options[selected]?.isCorrect);

  const check = (event: React.FormEvent) => {
    event.preventDefault();
    if (selected === null || checked) return;
    setChecked(true);
    onAnswered();
  };

  return (
    <form id={formId} onSubmit={check} className="grid grid-cols-1 gap-7">
      <QuestionTitle text={quiz.question} headingRef={headingRef} />
      <AnswerOptions
        options={options.map((option, index) => ({
          key: String(index),
          text: option.text,
          state: optionState({ selected: selected === index, correct: Boolean(option.isCorrect), checked }),
          onSelect: () => {
            setSelected(index);
            onPicked();
          },
        }))}
      />
      {checked && <Verdict correct={isCorrect} answer={options.find((option) => option.isCorrect)?.text} explanation={quiz.explanation} />}
    </form>
  );
}
