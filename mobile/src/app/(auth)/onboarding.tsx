import React, { useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconArrowLeft } from '@tabler/icons-react-native';
import { color, font, GUTTER } from '@/theme';
import * as haptics from '@/lib/haptics';
import { useOnboardingStore } from '@/store/onboarding.store';
import Button from '@/components/app/Button';
import GridPaper from '@/components/app/GridPaper';
import IconButton from '@/components/app/IconButton';
import { LizardAsleep, LizardReading } from '@/components/app/Lizard';
import { Body, Title } from '@/components/app/Text';
import TimeSheet, { formatTime } from '@/components/app/TimeSheet';
import Row, { List } from '@/components/app/Row';
import Wordmark from '@/components/app/Wordmark';

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { height, width } = useWindowDimensions();
  const finish = useOnboardingStore((state) => state.completeOnboarding);
  const [step, setStep] = useState<'intro' | 'reminder'>('intro');
  const [time, setTime] = useState({ hour: 19, minute: 0 });
  const [picking, setPicking] = useState(false);
  const bottom = { paddingBottom: Math.max(insets.bottom, 16) };

  const toRegister = async (on: boolean) => {
    if (on) haptics.success();
    await finish({ on, ...time });
    router.replace('/(auth)/register');
  };

  const toLogin = async () => {
    await finish();
    router.replace('/(auth)/login');
  };

  if (step === 'intro') {
    return (
      <View style={[styles.page, { paddingTop: insets.top }]}>
        <ScrollView contentContainerStyle={styles.grow}>
          <View style={styles.words}>
            <Wordmark />
            <Title style={styles.big}>Turn your lecture notes into practice questions</Title>
            <Body style={styles.lede}>Add a PDF, your lecturer’s slides or photos of your notebook, and practise with questions made from them. There are ready-made courses too.</Body>
          </View>
          <View style={styles.scene}>
            <GridPaper />
            <LizardReading width={Math.min(width * 0.72, height * 0.36, 340)} body={color.ink900} style={styles.lizard} />
          </View>
        </ScrollView>
        <View style={[styles.actions, bottom]}>
          <Button onPress={() => setStep('reminder')}>Create a free account</Button>
          <Button kind="outline" onPress={() => void toLogin()}>
            I have an account
          </Button>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.page, { paddingTop: insets.top }]}>
      <View style={styles.bar}>
        <IconButton label="Go back" onPress={() => setStep('intro')}>
          <IconArrowLeft size={26} color={color.ink900} />
        </IconButton>
      </View>
      <ScrollView contentContainerStyle={[styles.grow, styles.words]}>
        <Title style={styles.big}>Should we remind you to study?</Title>
        <Body style={styles.lede}>If some days pass and you have not studied, we send one notification at the time you pick. Never more than one every five days.</Body>
        <View style={styles.time}>
          <List>
            <Row title="Remind me at" value={formatTime(time)} label={`Remind me at ${formatTime(time)}. Change the time`} onPress={() => setPicking(true)} />
          </List>
        </View>
        <LizardAsleep width={Math.min(width - GUTTER * 2, 340)} style={styles.asleep} />
      </ScrollView>
      <View style={[styles.actions, bottom]}>
        <Button onPress={() => void toRegister(true)}>Yes, remind me</Button>
        <Button kind="outline" onPress={() => void toRegister(false)}>
          No reminders
        </Button>
      </View>
      <TimeSheet open={picking} value={time} onPick={setTime} onClose={() => setPicking(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: color.page },
  grow: { flexGrow: 1 },
  bar: { minHeight: 56, justifyContent: 'center', paddingHorizontal: 8 },
  words: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: GUTTER, paddingTop: 16 },
  big: { fontFamily: font.headlineHeavy, fontSize: 40, lineHeight: 42, letterSpacing: -1.4, marginTop: 20 },
  lede: { fontSize: 17, lineHeight: 26, marginTop: 14 },
  scene: { flex: 1, minHeight: 250, marginTop: 28, overflow: 'hidden', backgroundColor: color.violet },
  lizard: { position: 'absolute', right: 12, bottom: -14 },
  time: { marginTop: 28 },
  asleep: { marginTop: 'auto', marginBottom: 12, alignSelf: 'flex-end' },
  actions: { width: '100%', maxWidth: 560, alignSelf: 'center', gap: 10, paddingHorizontal: GUTTER, paddingTop: 16 },
});
