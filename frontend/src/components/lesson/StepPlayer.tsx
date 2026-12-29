'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, Flag, Maximize2, Minimize2 } from 'lucide-react';
import FocusFrame from '@/components/app/FocusFrame';
import { EmptyState } from '@/components/app/States';
import { LizardReading } from '@/components/landing/art/Lizard';
import { splitHeading, stepAsText } from '@/lib/lesson-step';
import { Topic } from '@/lib/types';
import ExerciseRunner from './ExerciseRunner';
import InfoStepBlock from './InfoStepBlock';
import InLessonAiTutor from './InLessonAiTutor';
import QuizStep from './QuizStep';
import { RichText } from './RichText';
import { useFullscreen, useLesson, useLessonKeys } from './useLesson';

const QUIZ_FORM = 'lesson-quiz';

interface StepPlayerProps {
  topic: Topic;
  onClose: () => void;
  onContinue: () => void;
  /** Says what Continue opens after the last step. */
  continueLabel: string;
}

export default function StepPlayer({ topic, onClose, onContinue, continueLabel }: StepPlayerProps) {
  const lesson = useLesson(topic);
  const { isFullscreen, toggle, leave } = useFullscreen();
  const heading = useRef<HTMLHeadingElement>(null);
  const { step, index, total, finished } = lesson;
  const [quiz, setQuiz] = useState({ index: -1, checked: false });

  const close = () => {
    leave();
    onClose();
  };

  useLessonKeys({
    onNext: finished ? onContinue : lesson.next,
    onPrevious: finished ? () => {} : lesson.previous,
    onToggleFullscreen: toggle,
    isFullscreen,
  });

  // Move screen reader and keyboard users to the new step, but not when the page first opens.
  const seen = useRef(index);
  useEffect(() => {
    if (seen.current === index && !finished) return;
    seen.current = index;
    heading.current?.focus({ preventScroll: true });
  }, [index, finished]);

  if (total === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <EmptyState
          title="This lesson has no content yet"
          action={
            <button type="button" onClick={close} className="btn btn-gold">
              Back to the course
            </button>
          }
        >
          It is listed in the course, but nothing has been written for it.
        </EmptyState>
      </div>
    );
  }

  if (finished) {
    return <Finished topic={topic} lesson={lesson} headingRef={heading} onClose={close} onContinue={onContinue} continueLabel={continueLabel} />;
  }

  // Wait for the saved position, so a returning student never sees step 1 flash past.
  if (!lesson.ready) return <div role="status" className="h-full bg-(--surface-page)"><span className="sr-only">Opening your lesson</span></div>;

  const { heading: title, step: body } = splitHeading(step, topic.title);
  const isQuiz = step.type === 'quiz' && Boolean(step.quiz);
  // On a question already answered once, Continue stays available until the student picks again.
  const needsCheck = isQuiz && (!lesson.canContinue || (quiz.index === index && !quiz.checked));
  const report = `mailto:info@sabilearn.online?subject=${encodeURIComponent(`Problem in lesson: ${topic.title}`)}&body=${encodeURIComponent(
    `Lesson: ${topic.title}\nStep: ${index + 1} of ${total}\nLesson ID: ${topic._id}\n\nWhat is wrong:\n`
  )}`;

  return (
    <FocusFrame
      title={topic.title}
      step={index + 1}
      total={total}
      onClose={close}
      closeLabel="Back to the course"
      scrollKey={index}
      tools={
        <>
          <InLessonAiTutor key={index} topicTitle={topic.title} stepTitle={title} stepContent={stepAsText(step, topic.description || '')} />
          <button
            type="button"
            onClick={toggle}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            title={isFullscreen ? 'Exit fullscreen (F)' : 'Fullscreen (F)'}
            className="icon-btn max-sm:hidden"
          >
            {isFullscreen ? <Minimize2 className="size-5" aria-hidden /> : <Maximize2 className="size-5" aria-hidden />}
          </button>
        </>
      }
      footer={
        <>
          {index > 0 && (
            <button type="button" onClick={lesson.previous} aria-label="Previous step" className="btn btn-outline shrink-0 px-4!">
              <ChevronLeft className="size-5" aria-hidden />
              <span className="max-sm:sr-only">Previous</span>
            </button>
          )}
          {needsCheck ? (
            <button type="submit" form={QUIZ_FORM} disabled={quiz.index !== index} className="btn btn-ink flex-1 sm:ml-auto sm:min-w-52 sm:flex-none">
              Check answer
            </button>
          ) : (
            <button type="button" onClick={lesson.next} className="btn btn-gold flex-1 sm:ml-auto sm:min-w-52 sm:flex-none">
              {lesson.isLastStep ? 'Finish lesson' : 'Continue'}
            </button>
          )}
        </>
      }
    >
      {isQuiz && step.quiz ? (
        <QuizStep key={step._id || index} quiz={step.quiz} formId={QUIZ_FORM} onPicked={() => setQuiz({ index, checked: false })} onAnswered={() => {
            setQuiz({ index, checked: true });
            lesson.markAnswered();
          }}
          headingRef={heading}
        />
      ) : (
        <>
          <h1 ref={heading} tabIndex={-1} className="font-headline text-3xl leading-tight font-bold text-(--ink-900) outline-none sm:text-4xl">
            <RichText text={title} />
          </h1>
          <div className="mt-6 text-lg leading-relaxed">
            {step.type === 'exercise' && step.exercise ? (
              <ExerciseRunner key={step._id || index} exercise={step.exercise} />
            ) : (
              <InfoStepBlock key={step._id || index} content={body} label={title} />
            )}
          </div>
        </>
      )}
      <a href={report} className="mt-14 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-(--ink-700) hover:underline">
        <Flag className="size-4" aria-hidden /> Report a problem with this step
      </a>
    </FocusFrame>
  );
}

interface FinishedProps extends Omit<StepPlayerProps, 'topic'> {
  topic: Topic;
  lesson: ReturnType<typeof useLesson>;
  headingRef: React.Ref<HTMLHeadingElement>;
}

function Finished({ topic, lesson, headingRef, onClose, onContinue, continueLabel }: FinishedProps) {
  const { saveState, courseComplete, earnedXp } = lesson;
  return (
    <div className="grid min-h-full place-items-center bg-(--surface-page) px-4 py-10 sm:px-6">
      <div className="w-full max-w-xl">
        <LizardReading className="w-56 sm:w-72" />
        <h1 ref={headingRef} tabIndex={-1} className="mt-6 font-headline text-4xl leading-tight font-bold text-(--ink-900) outline-none sm:text-5xl">
          {courseComplete ? 'You finished the course' : 'Lesson finished'}
        </h1>
        <p className="mt-3 text-lg text-(--ink-700)">
          {courseComplete ? <>Every lesson is done, ending with {topic.title}.</> : topic.title}
        </p>
        <div role="status" className="mt-5 min-h-7 text-lg text-(--ink-900)">
          {saveState === 'saving' && 'Saving your progress'}
          {saveState === 'saved' && (earnedXp > 0 ? <strong className="font-semibold">{earnedXp} XP earned. Progress saved.</strong> : 'Progress saved.')}
          {saveState === 'failed' && (
            <span className="font-semibold text-(--danger-text)">Your progress was not saved. Check your connection and try again.</span>
          )}
        </div>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          {saveState === 'failed' ? (
            <button type="button" onClick={lesson.retrySave} className="btn btn-gold">
              Save again
            </button>
          ) : (
            <button type="button" onClick={courseComplete ? onClose : onContinue} disabled={saveState === 'saving'} className="btn btn-gold">
              {courseComplete ? 'Back to the course' : continueLabel}
            </button>
          )}
          {(!courseComplete || saveState === 'failed') && (
            <button type="button" onClick={onClose} className="btn btn-outline">
              Course contents
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
