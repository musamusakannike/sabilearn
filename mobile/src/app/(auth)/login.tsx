import React, { useRef, useState } from 'react';
import { StyleSheet, type TextInput, View } from 'react-native';
import { router } from 'expo-router';
import * as haptics from '@/lib/haptics';
import Button from '@/components/app/Button';
import Field from '@/components/app/Field';
import Screen from '@/components/app/Screen';
import { Problem } from '@/components/app/States';
import { TextLink, Title } from '@/components/app/Text';
import Wordmark from '@/components/app/Wordmark';
import { OtherWays, Switcher, TermsNote } from '@/components/auth/AuthParts';
import { isEmail, useAuthFlow } from '@/components/auth/useAuthFlow';

export default function LoginScreen() {
  const flow = useAuthFlow();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const second = useRef<TextInput>(null);

  const submit = () => {
    const found: typeof errors = {};
    if (!isEmail(email)) found.email = 'Enter the email you signed up with.';
    if (!password) found.password = 'Enter your password.';
    setErrors(found);
    if (Object.keys(found).length) return haptics.error();
    void flow.login(email.trim(), password);
  };

  return (
    <Screen>
      <Wordmark />
      <Title style={styles.title}>Welcome back</Title>
      <OtherWays busy={flow.busy} onGoogle={flow.google} onApple={flow.apple} />
      <View style={styles.form}>
        <Field
          label="Email"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            setErrors((now) => ({ ...now, email: undefined }));
          }}
          error={errors.email}
          editable={!flow.busy}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="username"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => second.current?.focus()}
        />
        <View>
          <Field
            ref={second}
            label="Password"
            password
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              setErrors((now) => ({ ...now, password: undefined }));
            }}
            error={errors.password}
            editable={!flow.busy}
            autoCapitalize="none"
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={submit}
          />
          <TextLink style={styles.forgot} onPress={() => router.push('/(auth)/forgot-password')}>
            Forgot your password?
          </TextLink>
        </View>
        <Problem>{flow.error}</Problem>
        <Button onPress={submit} disabled={flow.busy !== null} busy={flow.busy === 'form' && 'Logging in'}>
          Log in
        </Button>
        <TermsNote action="logging in" />
      </View>
      <Switcher question="New here?" answer="Create a free account" onPress={() => router.replace('/(auth)/register')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 40, lineHeight: 44, letterSpacing: -1.4, marginTop: 24, marginBottom: 24 },
  form: { gap: 18 },
  forgot: { alignSelf: 'flex-start', paddingVertical: 12, marginBottom: -8 },
});
