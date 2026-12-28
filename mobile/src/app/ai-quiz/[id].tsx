import { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import {
  IconArrowLeft,
  IconClock,
  IconCheck,
  IconX,
  IconRotateClockwise,
  IconChevronRight,
  IconChevronLeft,
  IconAward,
} from '@tabler/icons-react-native';
import { aiApi, progressApi } from '@/lib/api';
import RichMathText from '@/components/ui/RichMathText';
import { AiHistoryItem, AiQuizQuestion } from '@/lib/types';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import ProgressBar from '@/components/ui/ProgressBar';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import OfflineBanner from '@/components/common/OfflineBanner';
import { ResponsiveContainer } from '@/components/ResponsiveContainer';
import { useTheme, fontFamilies, fontSizes, radii, spacing } from '@/theme';
import * as haptics from '@/lib/haptics';

export default function MobileAIQuizAttemptScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();

  const [quizItem, setQuizItem] = useState<AiHistoryItem | null>(null);
  const [questions, setQuestions] = useState<AiQuizQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Stepper state
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  // Timed quizzes begin when the student says so.
  const [deadline, setDeadline] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [timeRanOut, setTimeRanOut] = useState(false);
  const timeLimitMinutes = Number(quizItem?.metadata?.timeLimitMinutes) || 0;
  const instantFeedback = quizItem?.metadata?.feedback === 'instant';
  const startedAt = useRef(Date.now());

  const s = makeStyles(colors);

  const fetchQuiz = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const res = await aiApi.getHistoryById(id);
      if (res.data?.success && res.data?.data) {
        const item = res.data.data;
        setQuizItem(item);
        startedAt.current = Date.now();

        let parsedQuestions: AiQuizQuestion[] = [];
        if (Array.isArray(item.result)) {
          parsedQuestions = item.result;
        } else if (typeof item.result === 'string') {
          try {
            const clean = item.result.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
            parsedQuestions = JSON.parse(clean);
          } catch {
            parsedQuestions = [];
          }
        }

        if (parsedQuestions.length > 0) {
          setQuestions(parsedQuestions);
        } else {
          setError('No questions found in this quiz.');
        }
      } else {
        setError('Quiz not found.');
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load quiz details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchQuiz();
  }, [fetchQuiz]);

  const handleSelectOption = (questionIdx: number, optionIdx: number) => {
    if (isSubmitted || (instantFeedback && selectedAnswers[questionIdx] !== undefined)) return;
    haptics.selection();
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionIdx]: optionIdx,
    }));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      haptics.light();
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      haptics.light();
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const calculateScore = () => {
    let correctCount = 0;
    questions.forEach((q, idx) => {
      const selectedOptIdx = selectedAnswers[idx];
      if (selectedOptIdx !== undefined && q.options[selectedOptIdx]?.isCorrect) {
        correctCount++;
      }
    });
    return {
      correctCount,
      total: questions.length,
      percentage: Math.round((correctCount / questions.length) * 100),
    };
  };

  const finish = () => {
    haptics.success();
    setIsSubmitted(true);

    const score = calculateScore();
    const duration = Math.round((Date.now() - startedAt.current) / 1000);
    const courseId = quizItem?.metadata?.courseId || quizItem?._id;

    if (courseId && score.total > 0) {
      progressApi.submitMcqSession({
        course: courseId,
        mcqAnswered: score.total,
        mcqCorrect: score.correctCount,
        duration,
        score: score.percentage,
      }).catch(() => {});
    }
  };

  const handleSubmit = () => {
    const missing = questions.length - Object.keys(selectedAnswers).length;
    if (!missing) return finish();
    Alert.alert('Finish now?', `${missing} question${missing === 1 ? ' is' : 's are'} not answered.`, [
      { text: 'Keep going', style: 'cancel' },
      { text: 'Finish', onPress: finish },
    ]);
  };

  const start = () => {
    startedAt.current = Date.now();
    setSecondsLeft(timeLimitMinutes * 60);
    setDeadline(Date.now() + timeLimitMinutes * 60_000);
  };

  // The clock follows real time, so leaving the app does not pause it.
  const onTimeUp = useRef(finish);
  useEffect(() => {
    onTimeUp.current = finish;
  });
  useEffect(() => {
    if (!deadline || isSubmitted) return;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0) {
        clearInterval(timer);
        setTimeRanOut(true);
        onTimeUp.current();
      }
    }, 500);
    return () => clearInterval(timer);
  }, [deadline, isSubmitted]);

  const handleRetake = () => {
    haptics.light();
    setSelectedAnswers({});
    setIsSubmitted(false);
    setTimeRanOut(false);
    setDeadline(null);
    setCurrentIndex(0);
    startedAt.current = Date.now();
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error || !quizItem || questions.length === 0) {
    return (
      <SafeAreaView style={s.container} edges={['top']}>
        <View style={s.topBar}>
          <Pressable onPress={() => router.back()} style={s.backBtn}>
            <IconArrowLeft size={20} color={colors.textPrimary} />
          </Pressable>
          <Text style={s.pageTitle}>Quiz Error</Text>
        </View>
        <View style={s.errorWrap}>
          <Text style={s.errorMsg}>{error || 'Could not load quiz.'}</Text>
          <Pressable onPress={() => router.back()} style={s.retryBtn}>
            <Text style={s.retryBtnText}>All quizzes</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const scoreInfo = calculateScore();
  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(selectedAnswers).length;
  const chosenOption = selectedAnswers[currentIndex];
  const revealed = instantFeedback && chosenOption !== undefined;
  const progressPercent = ((currentIndex + 1) / questions.length) * 100;

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <OfflineBanner />

      <ResponsiveContainer maxWidth={760} style={{ flex: 1 }}>
        {/* Top Header */}
        <View style={s.topBar}>
        <Pressable
          onPress={() => {
            haptics.light();
            router.back();
          }}
          style={s.backBtn}
        >
          <IconArrowLeft size={20} color={colors.textPrimary} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={s.pageTitle} numberOfLines={1}>
            {quizItem.title || 'AI Quiz'}
          </Text>
          <Text style={s.pageSubtitle}>{questions.length} questions</Text>
        </View>
        {deadline && !isSubmitted ? (
          <View accessibilityRole="timer" style={[s.clock, secondsLeft <= 60 && s.clockLow]}>
            <IconClock size={16} color={secondsLeft <= 60 ? colors.danger : '#5B4FE8'} />
            <Text style={[s.clockText, secondsLeft <= 60 && { color: colors.danger }]}>
              {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}
            </Text>
          </View>
        ) : null}
      </View>

      {!isSubmitted && timeLimitMinutes > 0 && !deadline ? (
        <View style={s.startWrap}>
          <IconClock size={44} color="#5B4FE8" />
          <Text style={s.resultsTitle}>{questions.length} questions in {timeLimitMinutes} minutes</Text>
          <Text style={s.startHint}>The clock starts when you do. We will mark what you have when time ends.</Text>
          <Button variant="ai" size="lg" fullWidth onPress={start}>Start</Button>
        </View>
      ) : !isSubmitted ? (
        <View style={{ flex: 1 }}>
          <ScrollView style={s.scroll} contentContainerStyle={s.content}>
            {/* Progress Header */}
            <View style={s.progressCard}>
              <View style={s.progressMetaRow}>
                <Text style={s.stepText}>
                  Question {currentIndex + 1} of {questions.length}
                </Text>
                <Text style={s.stepText}>
                  {answeredCount}/{questions.length} Answered
                </Text>
              </View>
              <ProgressBar value={progressPercent} />
            </View>

            {/* Question Box */}
            <Card>
              <Text style={s.qOverline}>Question {currentIndex + 1}</Text>
              <RichMathText text={currentQuestion.question} style={s.qTitle} color={colors.textPrimary} fontSize={fontSizes.lg} />

              {/* Options */}
              <View style={s.optionsList}>
                {currentQuestion.options.map((opt, oIdx) => {
                  const isSelected = chosenOption === oIdx;
                  const isRight = revealed && opt.isCorrect;
                  const isWrong = revealed && isSelected && !opt.isCorrect;
                  const label = String.fromCharCode(65 + oIdx);

                  return (
                    <Pressable
                      key={oIdx}
                      onPress={() => handleSelectOption(currentIndex, oIdx)}
                      disabled={revealed}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: isSelected, disabled: revealed }}
                      accessibilityHint={isRight ? 'Correct answer' : isWrong ? 'Wrong answer' : undefined}
                      style={[s.optionCard, isSelected && s.optionCardSelected, isRight && s.reviewOptCorrect, isWrong && s.reviewOptIncorrect]}
                    >
                      <View style={[s.optionBadge, isSelected && s.optionBadgeSelected]}>
                        <Text style={[s.optionBadgeText, isSelected && s.optionBadgeTextSelected]}>
                          {label}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <RichMathText text={opt.text} style={[s.optionText, isSelected && s.optionTextSelected]} color={colors.textPrimary} fontSize={fontSizes.base} />
                      </View>
                      {isRight ? <IconCheck size={20} color={colors.success} /> : null}
                      {isWrong ? <IconX size={20} color={colors.danger} /> : null}
                    </Pressable>
                  );
                })}
              </View>
              {revealed ? (
                <View accessibilityLiveRegion="polite" style={[s.explanationBox, { marginTop: spacing.lg }]}>
                  <Text style={s.explanationHeading}>{currentQuestion.options[chosenOption]?.isCorrect ? 'Correct' : 'Not quite'}</Text>
                  <RichMathText text={currentQuestion.explanation} style={s.explanationText} color={colors.textPrimary} fontSize={fontSizes.sm} />
                  {currentQuestion.page ? <Text style={s.pageSubtitle}>From page {currentQuestion.page} of your notes</Text> : null}
                </View>
              ) : null}
            </Card>
          </ScrollView>

          {/* Stepper Footer */}
          <View style={s.footerBar}>
            <Pressable
              onPress={handlePrev}
              disabled={currentIndex === 0}
              style={[s.navBtn, currentIndex === 0 && s.navBtnDisabled]}
            >
              <IconChevronLeft size={18} color={currentIndex === 0 ? colors.textTertiary : colors.textPrimary} />
              <Text style={[s.navBtnText, currentIndex === 0 && s.navBtnTextDisabled]}>Prev</Text>
            </Pressable>

            {currentIndex < questions.length - 1 ? (
              <Pressable onPress={handleNext} style={s.primaryBtn}>
                <Text style={s.primaryBtnText}>Next</Text>
                <IconChevronRight size={18} color="#FFFFFF" />
              </Pressable>
            ) : (
              <Pressable
                onPress={handleSubmit}
                style={s.primaryBtn}
              >
                <Text style={s.primaryBtnText}>Finish quiz</Text>
                <IconCheck size={18} color="#FFFFFF" />
              </Pressable>
            )}
          </View>
        </View>
      ) : (
        /* Results & Explanations Review View */
        <ScrollView style={s.scroll} contentContainerStyle={s.content}>
          {/* Summary Card */}
          <View style={s.resultsCard}>
            <View style={s.awardIconWrap}>
              <IconAward size={32} color="#F2A900" />
            </View>
            <Text style={s.resultsTitle}>{timeRanOut ? 'Time is up' : 'Quiz finished'}</Text>
            <Text style={s.resultsScoreText}>
              Your score: <Text style={s.boldText}>{scoreInfo.correctCount}</Text> /{' '}
              <Text style={s.boldText}>{scoreInfo.total}</Text> ({scoreInfo.percentage}%)
            </Text>

            <View style={s.resultsBtnRow}>
              <Pressable onPress={handleRetake} style={s.retakeBtn}>
                <IconRotateClockwise size={16} color={colors.textPrimary} />
                <Text style={s.retakeBtnText}>Try again</Text>
              </Pressable>
              <Pressable onPress={() => router.back()} style={s.doneBtn}>
                <Text style={s.doneBtnText}>All quizzes</Text>
              </Pressable>
            </View>
          </View>

          {/* Detailed Explanations */}
          <Text style={s.explanationsHeading}>Answers explained</Text>

          {questions.map((q, qIdx) => {
            const selectedOptIdx = selectedAnswers[qIdx];
            const correctOptIdx = q.options.findIndex((o) => o.isCorrect);
            const isCorrect = selectedOptIdx === correctOptIdx;

            return (
              <Card key={qIdx}>
                <View style={s.reviewTopRow}>
                  <Text style={s.reviewQNum}>Question {qIdx + 1}</Text>
                  {isCorrect ? (
                    <Badge variant="beginner">Correct</Badge>
                  ) : (
                    <Badge variant="advanced">{selectedOptIdx === undefined ? 'Not answered' : 'Incorrect'}</Badge>
                  )}
                </View>

                <RichMathText text={q.question} style={s.reviewQText} color={colors.textPrimary} fontSize={fontSizes.base} />

                <View style={s.reviewOptionsList}>
                  {q.options.map((opt, oIdx) => {
                    const isOptionSelected = selectedOptIdx === oIdx;
                    const isOptionCorrect = opt.isCorrect;

                    let cardStyle: any = s.reviewOptCard;
                    if (isOptionCorrect) cardStyle = [s.reviewOptCard, s.reviewOptCorrect];
                    else if (isOptionSelected && !isOptionCorrect) cardStyle = [s.reviewOptCard, s.reviewOptIncorrect];

                    return (
                      <View key={oIdx} style={cardStyle}>
                        <View style={{ flex: 1 }}>
                          <RichMathText text={`${String.fromCharCode(65 + oIdx)}. ${opt.text}`} style={s.reviewOptText} color={colors.textPrimary} fontSize={fontSizes.sm} />
                        </View>
                        {isOptionCorrect && <IconCheck size={16} color={colors.success} />}
                        {isOptionSelected && !isOptionCorrect && <IconX size={16} color={colors.danger} />}
                      </View>
                    );
                  })}
                </View>

                {q.explanation && (
                  <View style={s.explanationBox}>
                    <Text style={s.explanationHeading}>Explanation{q.page ? ` (page ${q.page} of your notes)` : ''}</Text>
                    <RichMathText text={q.explanation} style={s.explanationText} color={colors.textPrimary} fontSize={fontSizes.sm} />
                  </View>
                )}
              </Card>
            );
          })}
        </ScrollView>
      )}
      </ResponsiveContainer>
    </SafeAreaView>
  );
}

function makeStyles(c: any) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: c.bgApp },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.md,
      gap: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: c.borderSubtle,
    },
    backBtn: {
      width: 36,
      height: 36,
      borderRadius: radii.full,
      backgroundColor: c.surface,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: c.borderSubtle,
    },
    pageTitle: { fontSize: fontSizes.base, fontFamily: fontFamilies.displaySemiBold, color: c.textPrimary },
    pageSubtitle: { fontSize: fontSizes.xs, fontFamily: fontFamilies.sans, color: c.textSecondary },
    scroll: { flex: 1 },
    content: { padding: spacing.xl, gap: spacing.lg },
    errorWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.md },
    errorMsg: { fontSize: fontSizes.sm, fontFamily: fontFamilies.sans, color: c.danger, textAlign: 'center' },
    retryBtn: {
      backgroundColor: c.brandPrimary,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.md,
      borderRadius: radii.md,
    },
    retryBtnText: { fontSize: fontSizes.sm, fontFamily: fontFamilies.sansSemiBold, color: '#FFFFFF' },
    progressCard: { gap: spacing.xs, backgroundColor: c.surface, padding: spacing.md, borderRadius: radii.lg },
    progressMetaRow: { flexDirection: 'row', justifyContent: 'space-between' },
    stepText: { fontSize: fontSizes.xs, fontFamily: fontFamilies.sansMedium, color: c.textSecondary },
    qOverline: { fontSize: fontSizes.xs, fontFamily: fontFamilies.sansSemiBold, color: '#5B4FE8', textTransform: 'uppercase', marginBottom: spacing.xs },
    qTitle: { fontSize: fontSizes.lg, fontFamily: fontFamilies.sansSemiBold, color: c.textPrimary, marginBottom: spacing.lg, lineHeight: 26 },
    optionsList: { gap: spacing.md },
    optionCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: spacing.base,
      borderRadius: radii.lg,
      borderWidth: 1,
      borderColor: c.borderSubtle,
      backgroundColor: c.surface,
      gap: spacing.md,
    },
    optionCardSelected: {
      backgroundColor: 'rgba(91,79,232,0.1)',
      borderColor: '#5B4FE8',
    },
    optionBadge: {
      width: 32,
      height: 32,
      borderRadius: radii.full,
      backgroundColor: c.bgApp,
      alignItems: 'center',
      justifyContent: 'center',
    },
    optionBadgeSelected: { backgroundColor: '#5B4FE8' },
    optionBadgeText: { fontSize: fontSizes.xs, fontFamily: fontFamilies.sansBold, color: c.textPrimary },
    optionBadgeTextSelected: { color: '#FFFFFF' },
    optionText: { flex: 1, fontSize: fontSizes.sm, fontFamily: fontFamilies.sans, color: c.textPrimary },
    optionTextSelected: { fontFamily: fontFamilies.sansSemiBold, color: '#5B4FE8' },
    footerBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.md,
      borderTopWidth: 1,
      borderTopColor: c.borderSubtle,
      backgroundColor: c.surface,
    },
    navBtn: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingVertical: spacing.sm, paddingHorizontal: spacing.md },
    navBtnDisabled: { opacity: 0.4 },
    navBtnText: { fontSize: fontSizes.sm, fontFamily: fontFamilies.sansMedium, color: c.textPrimary },
    navBtnTextDisabled: { color: c.textTertiary },
    primaryBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      backgroundColor: '#5B4FE8',
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.md,
      borderRadius: radii.md,
    },
    clock: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: spacing.md, minHeight: 36, borderRadius: radii.full, backgroundColor: 'rgba(91,79,232,0.1)' },
    clockLow: { backgroundColor: 'rgba(229,72,77,0.1)' },
    clockText: { fontSize: fontSizes.sm, fontFamily: fontFamilies.sansBold, color: '#5B4FE8', fontVariant: ['tabular-nums'] },
    startWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.xl },
    startHint: { fontSize: fontSizes.sm, lineHeight: 21, fontFamily: fontFamilies.sans, color: c.textSecondary, textAlign: 'center', marginBottom: spacing.md },
    primaryBtnText: { fontSize: fontSizes.sm, fontFamily: fontFamilies.sansSemiBold, color: '#FFFFFF' },
    resultsCard: {
      backgroundColor: c.surface,
      borderRadius: radii['2xl'],
      padding: spacing.xl,
      alignItems: 'center',
      gap: spacing.md,
      borderWidth: 1,
      borderColor: c.borderSubtle,
    },
    awardIconWrap: {
      width: 56,
      height: 56,
      borderRadius: radii.full,
      backgroundColor: 'rgba(242,169,0,0.15)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    resultsTitle: { fontSize: fontSizes.xl, fontFamily: fontFamilies.displayBold, color: c.textPrimary },
    resultsScoreText: { fontSize: fontSizes.base, fontFamily: fontFamilies.sans, color: c.textSecondary },
    boldText: { fontFamily: fontFamilies.sansBold, color: c.textPrimary },
    resultsBtnRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.xs },
    retakeBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      borderRadius: radii.md,
      backgroundColor: c.bgApp,
      borderWidth: 1,
      borderColor: c.borderSubtle,
    },
    retakeBtnText: { fontSize: fontSizes.sm, fontFamily: fontFamilies.sansMedium, color: c.textPrimary },
    doneBtn: {
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.md,
      borderRadius: radii.md,
      backgroundColor: '#5B4FE8',
    },
    doneBtnText: { fontSize: fontSizes.sm, fontFamily: fontFamilies.sansSemiBold, color: '#FFFFFF' },
    explanationsHeading: { fontSize: fontSizes.lg, fontFamily: fontFamilies.sansSemiBold, color: c.textPrimary, marginTop: spacing.md },
    reviewTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.xs },
    reviewQNum: { fontSize: fontSizes.xs, fontFamily: fontFamilies.sansMedium, color: c.textSecondary },
    reviewQText: { fontSize: fontSizes.base, fontFamily: fontFamilies.sansSemiBold, color: c.textPrimary, marginBottom: spacing.md },
    reviewOptionsList: { gap: spacing.xs, marginBottom: spacing.md },
    reviewOptCard: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: spacing.md,
      borderRadius: radii.md,
      borderWidth: 1,
      borderColor: c.borderSubtle,
      backgroundColor: c.bgApp,
    },
    reviewOptCorrect: { backgroundColor: 'rgba(31,157,85,0.1)', borderColor: c.success },
    reviewOptIncorrect: { backgroundColor: 'rgba(229,72,77,0.1)', borderColor: c.danger },
    reviewOptText: { fontSize: fontSizes.sm, fontFamily: fontFamilies.sans, color: c.textPrimary, flex: 1 },
    explanationBox: {
      backgroundColor: 'rgba(91,79,232,0.1)',
      borderWidth: 1,
      borderColor: 'rgba(91,79,232,0.2)',
      borderRadius: radii.md,
      padding: spacing.md,
      gap: spacing.xs,
    },
    explanationHeading: { fontSize: fontSizes.xs, fontFamily: fontFamilies.sansBold, color: '#5B4FE8' },
    explanationText: { fontSize: fontSizes.sm, fontFamily: fontFamilies.sans, color: c.textPrimary, lineHeight: 21 },
  });
}
