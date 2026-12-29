'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronLeft, LayoutGrid } from 'lucide-react';
import {
  buildCourseAllQuestionsTopic,
  buildCourseCustomQuizTopic,
  buildCourseRandomQuizTopic,
  getCourseTopicById,
  reconstructCourseQuizTopic,
} from '@/data/public-quizzes/build';
import { useIsClient } from '@/lib/redirect';
import { timeAgo } from '@/lib/time';
import { PublicQuizCourse, PublicQuizOption, PublicQuizTopic, RecommendedCourse } from '@/types/public-quiz';
import { clearPublicQuizProgress, getPublicQuizProgress, savePublicQuizProgress } from '@/utils/publicQuizStorage';
import { shuffleOptions } from '@/utils/shuffleOptions';
import Dialog, { useConfirm } from '@/components/app/Dialog';
import FocusFrame from '@/components/app/FocusFrame';
import { AnswerOptions, optionState, QuestionTitle, Verdict } from '@/components/app/Question';
import QuestionMap from './QuestionMap';
import QuizResults from './QuizResults';

const DEFAULT_COUNT = 30;
const MIXES = ['all', 'random', 'custom'];

interface QuizRunnerProps {
  course: PublicQuizCourse;
  topicId: string;
  recommendedCourse?: RecommendedCourse;
}

type OptionOrder = Record<number, PublicQuizOption[]>;

/** Saved places and shuffling live in the browser, so nothing is drawn until it is there. */
export default function QuizRunner({ course, topicId, recommendedCourse }: QuizRunnerProps) {
  const params = useSearchParams();
  const topics = params.get('topics') || '';
  const count = params.get('count') || '';
  // Saved places use this key. Changing it would lose them.
  const sessionKey = topicId === 'random' ? `random_${Number(count) || 50}` : topicId === 'custom' ? `custom_${topics}_${count || 'all'}` : topicId;

  const build = useCallback((): PublicQuizTopic | undefined => {
    if (topicId === 'all') return buildCourseAllQuestionsTopic(course);
    if (topicId === 'random') return buildCourseRandomQuizTopic(course, Number(count) || 50);
    if (topicId === 'custom') {
      const ids = topics.split(',').map((id) => id.trim()).filter(Boolean);
      return buildCourseCustomQuizTopic(course, ids, !count || count === 'all' ? 'all' : Math.max(1, Number(count) || DEFAULT_COUNT));
    }
    return getCourseTopicById(course, topicId);
  }, [course, topicId, topics, count]);

  const ready = useIsClient();
  return (
    <div className="redesign h-dvh overflow-y-auto bg-(--surface-page) font-text text-(--ink-700)">
      {ready ? (
        <Session key={sessionKey} course={course} topicId={topicId} sessionKey={sessionKey} build={build} recommendedCourse={recommendedCourse} />
      ) : (
        <p role="status" className="p-8">
          Opening your quiz
        </p>
      )}
    </div>
  );
}

const orderOptions = (topic: PublicQuizTopic | undefined, saved: OptionOrder = {}): OptionOrder =>
  Object.fromEntries((topic?.questions ?? []).map((question, index) => [index, saved[index] ?? shuffleOptions(question.options)]));

function Session({ course, topicId, sessionKey, build, recommendedCourse }: QuizRunnerProps & { sessionKey: string; build: () => PublicQuizTopic | undefined }) {
  const router = useRouter();
  const base = `/public-quizzes/${course.slug}`;

  const [saved, setSaved] = useState(() => {
    const progress = getPublicQuizProgress(course.slug, sessionKey);
    return progress && Object.keys(progress.userAnswers ?? {}).length ? progress : null;
  });
  const [topic, setTopic] = useState(() => {
    const fresh = build();
    // Mixed quizzes are drawn at random, so carrying on needs the same questions again.
    return saved?.questionIds?.length && fresh ? reconstructCourseQuizTopic(course, topicId, fresh.title, saved.questionIds) : fresh;
  });
  const [options, setOptions] = useState<OptionOrder>(() => orderOptions(topic, saved?.shuffledOptionsMap));
  const [index, setIndex] = useState(0);
  const [furthest, setFurthest] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [finished, setFinished] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [confirm, confirmDialog] = useConfirm();
  const heading = useRef<HTMLHeadingElement>(null);

  const questions = useMemo(() => topic?.questions ?? [], [topic]);
  const total = questions.length;
  const question = questions[index];
  const chosen = answers[index];
  const isLast = index === total - 1;

  const goTo = useCallback((next: number) => {
    setIndex(next);
    setFurthest((previous) => Math.max(previous, next));
  }, []);

  useEffect(() => {
    const given = Object.keys(answers);
    if (!topic || !given.length || finished) return;
    const seen = Object.fromEntries(given.map((key) => [key, options[Number(key)]]));
    savePublicQuizProgress(course.slug, sessionKey, topicId, index, answers, seen, MIXES.includes(topicId) ? topic.questions.map((item) => item.id) : undefined);
  }, [answers, course.slug, finished, index, options, sessionKey, topic, topicId]);

  const shown = useRef(index);
  useEffect(() => {
    if (shown.current === index) return;
    shown.current = index;
    heading.current?.focus({ preventScroll: true });
  }, [index]);

  const carryOn = () => {
    if (!saved) return;
    setAnswers(saved.userAnswers);
    goTo(Math.min(saved.currentQuestionIndex, total - 1));
    setSaved(null);
  };

  const startAgain = () => {
    clearPublicQuizProgress(course.slug, sessionKey);
    const fresh = build();
    setTopic(fresh);
    setOptions(orderOptions(fresh));
    setAnswers({});
    setIndex(0);
    setFurthest(0);
    setFinished(false);
    setSaved(null);
  };

  const finish = useCallback(async () => {
    const left = total - Object.keys(answers).length;
    if (left && !(await confirm({ title: `${left} question${left === 1 ? ' is' : 's are'} not answered`, body: 'They count as wrong in your score.', confirmLabel: 'Finish anyway', cancelLabel: 'Keep going' }))) return;
    clearPublicQuizProgress(course.slug, sessionKey);
    setMapOpen(false);
    setFinished(true);
  }, [answers, confirm, course.slug, sessionKey, total]);

  const next = useCallback(() => (isLast ? void finish() : goTo(index + 1)), [finish, goTo, index, isLast]);
  const pick = useCallback((id: string) => setAnswers((previous) => (previous[index] === undefined ? { ...previous, [index]: id } : previous)), [index]);

  useEffect(() => {
    if (finished || saved || !question) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || document.querySelector('dialog[open]')) return;
      const key = event.key.toLowerCase();
      // Enter on a focused button or link already does what it says.
      if (key === 'enter' && (event.target as HTMLElement).closest?.('button, a')) return;
      if (key === 'enter' || key === 'n') next();
      else if (key === 'p' && index > 0) goTo(index - 1);
      else {
        const position = 'abcdef'.includes(key) ? 'abcdef'.indexOf(key) : Number(key) - 1;
        const option = key.length === 1 ? options[index]?.[position] : undefined;
        if (option) pick(option.id);
        return;
      }
      event.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finished, goTo, index, next, options, pick, question, saved]);

  if (!topic || !question) {
    return (
      <Centered title="This quiz does not exist">
        <p className="mt-4 text-lg">The link may be old or mistyped.</p>
        <Link href={base} className="btn btn-gold mt-7">
          See {course.code} quizzes
        </Link>
      </Centered>
    );
  }

  if (saved) {
    const done = Object.keys(saved.userAnswers).length;
    return (
      <Centered title="Carry on where you stopped?">
        <p className="mt-4 text-lg">
          {topic.title}. You had answered {done} of {total} questions, {timeAgo(new Date(saved.timestamp).toISOString())}.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <button type="button" onClick={carryOn} className="btn btn-gold">
            Carry on
          </button>
          <button type="button" onClick={startAgain} className="btn btn-outline">
            Start again
          </button>
        </div>
      </Centered>
    );
  }

  if (finished) {
    return <QuizResults course={course} topic={topic} answers={answers} recommendedCourse={recommendedCourse} base={base} onAgain={startAgain} />;
  }

  const picked = question.options.find((option) => option.id === chosen);
  const right = question.options.find((option) => option.id === question.correctAnswer);
  const correct = chosen === question.correctAnswer;
  return (
    <>
      <FocusFrame
        title={`${course.code}: ${topic.title}`}
        step={index + 1}
        total={total}
        onClose={() => router.push(base)}
        closeLabel={`Back to ${course.code} quizzes`}
        scrollKey={index}
        tools={
          <button type="button" onClick={() => setMapOpen(true)} aria-label="All questions" title="All questions" className="icon-btn">
            <LayoutGrid className="size-5" aria-hidden />
          </button>
        }
        footer={
          <>
            {index > 0 && (
              <button type="button" onClick={() => goTo(index - 1)} aria-label="Previous question" className="btn btn-outline shrink-0 px-4!">
                <ChevronLeft className="size-5" aria-hidden />
                <span className="max-sm:sr-only">Previous</span>
              </button>
            )}
            <button type="button" onClick={next} className={`btn flex-1 sm:ml-auto sm:min-w-52 sm:flex-none ${chosen === undefined ? 'btn-outline' : 'btn-gold'}`}>
              {isLast ? 'Finish quiz' : chosen === undefined ? 'Skip for now' : 'Next question'}
            </button>
          </>
        }
      >
        <div key={index} className="grid grid-cols-1 gap-7">
          <QuestionTitle text={question.question} headingRef={heading} />
          <AnswerOptions
            options={(options[index] ?? []).map((option) => ({
              key: option.id,
              text: option.text,
              state: optionState({ selected: chosen === option.id, correct: option.id === question.correctAnswer, checked: chosen !== undefined }),
              onSelect: () => pick(option.id),
            }))}
          />
          {chosen !== undefined && <Verdict correct={correct} answer={right?.text} explanation={[!correct && picked?.whyWrong, question.explanation].filter(Boolean).join('\n\n')} />}
        </div>
      </FocusFrame>
      <Dialog
        open={mapOpen}
        onClose={() => setMapOpen(false)}
        variant="side"
        title="All questions"
        footer={
          <button type="button" onClick={finish} className="btn btn-outline">
            Finish quiz now
          </button>
        }
      >
        <QuestionMap
          questions={questions}
          answers={answers}
          current={index}
          furthest={furthest}
          onPick={(position) => {
            goTo(position);
            setMapOpen(false);
          }}
        />
      </Dialog>
      {confirmDialog}
    </>
  );
}

const Centered = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <main className="grid min-h-full place-items-center px-5 py-10">
    <div className="w-full max-w-xl">
      <h1 className="font-headline text-4xl leading-tight font-bold text-(--ink-900) sm:text-5xl">{title}</h1>
      {children}
    </div>
  </main>
);
