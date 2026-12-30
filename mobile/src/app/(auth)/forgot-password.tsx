import React, { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { authApi } from '@/lib/api';
import * as haptics from '@/lib/haptics';
import Button from '@/components/app/Button';
import Field from '@/components/app/Field';
import { LizardAsleep } from '@/components/app/Lizard';
import Screen from '@/components/app/Screen';
import { Problem } from '@/components/app/States';
import { Body, Strong, TextLink, Title } from '@/components/app/Text';
import { Switcher } from '@/components/auth/AuthParts';
import { isEmail } from '@/components/auth/useAuthFlow';

const SUPPORT = 'info@sabilearn.online';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const toLogin = () => router.replace('/(auth)/login');

  const submit = async () => {
    if (!isEmail(email)) {
      setEmailError('Enter the email you signed up with.');
      return haptics.error();
    }
    setStatus('sending');
    try {
      await authApi.forgotPassword(email.trim());
      haptics.success();
      setStatus('sent');
    } catch {
      haptics.error();
      setStatus('failed');
    }
  };

  if (status === 'sent') {
    return (
      <Screen back="/(auth)/login">
        <LizardAsleep width={260} style={styles.art} />
        <Title style={styles.title}>Check your email</Title>
        <Body style={styles.lede}>
          If <Strong style={{ fontSize: 17 }}>{email.trim()}</Strong> has an account, a reset link is on its way. It lasts one hour. Look in spam if you do not see it.
        </Body>
        <Button onPress={toLogin}>Back to log in</Button>
        <TextLink style={styles.other} onPress={() => setStatus('idle')}>
          Use a different email
        </TextLink>
      </Screen>
    );
  }

  return (
    <Screen back="/(auth)/login">
      <Title style={styles.title}>Reset your password</Title>
      <Body style={styles.lede}>Enter your email and we will send you a link to set a new one.</Body>
      <View style={styles.form}>
        <Field
          label="Email"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            setEmailError('');
          }}
          error={emailError}
          editable={status !== 'sending'}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          returnKeyType="send"
          onSubmitEditing={() => void submit()}
        />
        {status === 'failed' ? (
          <View>
            <Problem>We could not send the link. Check your connection and try again.</Problem>
            <TextLink style={styles.other} onPress={() => void Linking.openURL(`mailto:${SUPPORT}`)}>
              Write to {SUPPORT} for help
            </TextLink>
          </View>
        ) : null}
        <Button onPress={() => void submit()} busy={status === 'sending' && 'Sending'}>
          Send the link
        </Button>
      </View>
      <Switcher question="Remembered it?" answer="Log in" onPress={toLogin} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 40, lineHeight: 44, letterSpacing: -1.4, marginTop: 8 },
  lede: { fontSize: 17, lineHeight: 26, marginTop: 12, marginBottom: 24 },
  form: { gap: 18 },
  art: { marginTop: 8, marginBottom: 20 },
  other: { alignSelf: 'flex-start', paddingVertical: 12, marginTop: 6 },
});
