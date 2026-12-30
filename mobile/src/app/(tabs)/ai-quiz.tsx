import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, RefreshControl, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { IconBrain, IconPlayerPlay, IconTrash, IconHelpCircle, IconCalendar } from '@tabler/icons-react-native';
import { aiApi } from '@/lib/api';
import { AiHistoryItem } from '@/lib/types';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import EmptyState from '@/components/ui/EmptyState';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import OfflineBanner from '@/components/common/OfflineBanner';
import ScreenBackdrop from '@/components/common/ScreenBackdrop';
import ScreenHeader from '@/components/common/ScreenHeader';
import StudyStudio from '@/components/study/StudyStudio';
import { ResponsiveContainer } from '@/components/ResponsiveContainer';
import { useTheme, fontFamilies, fontSizes, spacing } from '@/theme';
import * as haptics from '@/lib/haptics';

export default function MobileAIQuizHubScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [historyItems, setHistoryItems] = useState<AiHistoryItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const s = makeStyles(colors);

  const fetchHistory = useCallback(async () => {
    try {
      const res = await aiApi.history({ type: 'quiz', limit: 20 });
      if (res.data?.success) {
        setHistoryItems(res.data.data || []);
      }
    } catch {
      // network
    } finally {
      setLoadingHistory(false);
      setRefreshing(false);
    }
  }, []);

  // Refreshes on return, so a quiz just made is in the list.
  useFocusEffect(
    useCallback(() => {
      void fetchHistory();
    }, [fetchHistory])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    haptics.light();
    void fetchHistory();
  }, [fetchHistory]);

  const handleDeleteHistory = (id: string) => {
    haptics.medium();
    Alert.alert('Delete quiz', 'Are you sure you want to delete this quiz?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await aiApi.deleteHistory(id);
            setHistoryItems((prev) => prev.filter((item) => item._id !== id));
            haptics.success();
          } catch {
            Alert.alert('Error', 'Failed to delete quiz.');
          }
        },
      },
    ]);
  };

  return (
    <View collapsable={false} style={s.container}>
      <ScreenBackdrop />
      <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ResponsiveContainer maxWidth={680} style={s.flex}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingTop: insets.top + 8, paddingBottom: insets.bottom + spacing['4xl'] }}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#5B4FE8" />}
          >
            <OfflineBanner />
            <ScreenHeader showBack title="Make a quiz" subtitle="Practise with questions from your own notes." />
            <StudyStudio kind="quiz" />

        <View style={s.historySection}>
          <View style={s.historyHeaderRow}>
            <Text style={s.historySectionTitle}>Your quizzes</Text>
            <Badge>{historyItems.length}</Badge>
          </View>

          {loadingHistory && !refreshing ? (
            <LoadingSpinner />
          ) : historyItems.length === 0 ? (
            <EmptyState
              icon={<IconBrain size={40} color={colors.textTertiary} />}
              title="No quizzes yet"
              description="Quizzes you make are kept here to retake any time."
            />
          ) : (
            <View style={s.historyList}>
              {historyItems.map((item) => {
                const questionCount = Array.isArray(item.result) ? item.result.length : item.metadata?.count || 0;
                const formattedDate = new Date(item.createdAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                });

                return (
                  <Card
                    key={item._id}
                    onPress={() => {
                      haptics.light();
                      router.push(`/ai-quiz/${item._id}` as any);
                    }}
                  >
                    <View style={s.cardTopRow}>
                      <Text style={s.quizTitle} numberOfLines={2}>
                        {item.title || `Quiz: ${item.prompt}`}
                      </Text>
                      <Pressable onPress={() => handleDeleteHistory(item._id)} hitSlop={10} accessibilityRole="button" accessibilityLabel="Delete quiz" style={s.trashBtn}>
                        <IconTrash size={16} color={colors.danger} />
                      </Pressable>
                    </View>
                    <View style={s.metaRow}>
                      <View style={s.metaItem}>
                        <IconHelpCircle size={14} color={colors.textTertiary} />
                        <Text style={s.metaText}>{questionCount} questions</Text>
                      </View>
                      <View style={s.metaItem}>
                        <IconCalendar size={14} color={colors.textTertiary} />
                        <Text style={s.metaText}>{formattedDate}</Text>
                      </View>
                    </View>
                    <View style={s.cardBottom}>
                      <Text style={s.takeQuizLabel}>Take quiz</Text>
                      <IconPlayerPlay size={14} color={colors.brandPrimaryHover} />
                    </View>
                  </Card>
                );
              })}
            </View>
          )}
        </View>
          </ScrollView>
        </ResponsiveContainer>
      </KeyboardAvoidingView>
    </View>
  );
}

function makeStyles(c: any) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFFFFF' },
    flex: { flex: 1 },
    historySection: { gap: spacing.md, marginTop: spacing['2xl'] },
    historyHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    historySectionTitle: { fontSize: fontSizes.lg, fontFamily: fontFamilies.sansSemiBold, color: c.textPrimary },
    historyList: { gap: spacing.md },
    cardTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.xs },
    trashBtn: { padding: spacing.xs },
    quizTitle: { flex: 1, fontSize: fontSizes.base, fontFamily: fontFamilies.sansSemiBold, color: c.textPrimary, marginBottom: spacing.sm },
    metaRow: { flexDirection: 'row', gap: spacing.lg, marginBottom: spacing.md },
    metaItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    metaText: { fontSize: fontSizes.xs, fontFamily: fontFamilies.sans, color: c.textSecondary },
    cardBottom: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: spacing.xs,
      borderTopWidth: 1,
      borderTopColor: c.borderSubtle,
      paddingTop: spacing.sm,
    },
    takeQuizLabel: { fontSize: fontSizes.xs, fontFamily: fontFamilies.sansSemiBold, color: c.brandPrimaryHover },
  });
}
