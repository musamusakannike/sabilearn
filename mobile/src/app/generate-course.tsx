import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ScreenBackdrop from '@/components/common/ScreenBackdrop';
import ScreenHeader from '@/components/common/ScreenHeader';
import OfflineBanner from '@/components/common/OfflineBanner';
import StudyStudio from '@/components/study/StudyStudio';
import { ResponsiveContainer } from '@/components/ResponsiveContainer';
import { spacing } from '@/theme';
import { PAGE } from '@/theme/brand';

export default function GenerateCourseScreen() {
  const insets = useSafeAreaInsets();
  return (
    <View collapsable={false} style={styles.container}>
      <ScreenBackdrop />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ResponsiveContainer maxWidth={680} style={styles.flex}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingTop: insets.top + 8, paddingBottom: insets.bottom + spacing['4xl'] }}
          >
            <OfflineBanner />
            <ScreenHeader showBack title="Make a course" subtitle="Lessons from your notes, with a quiz in each one." />
            <StudyStudio kind="course" />
          </ScrollView>
        </ResponsiveContainer>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: PAGE },
  flex: { flex: 1 },
});
