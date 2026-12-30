import React, { useRef, useState } from 'react';
import { StyleSheet, type TextInput, View } from 'react-native';
import { router } from 'expo-router';
import * as haptics from '@/lib/haptics';
import Button from '@/components/app/Button';
import Choice from '@/components/app/Choice';
import Field from '@/components/app/Field';
import Screen from '@/components/app/Screen';
import { Problem } from '@/components/app/States';
import { Body, Title } from '@/components/app/Text';
import Wordmark from '@/components/app/Wordmark';
import { OtherWays, Switcher, TermsNote } from '@/components/auth/AuthParts';
import { isEmail, useAuthFlow } from '@/components/auth/useAuthFlow';

type Level = 'beginner' | 'intermediate' | 'advanced';

const LEVELS: { value: Level; label: string }[] = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

const EMPTY = { firstName: '', lastName: '', email: '', password: '' };
type Name = keyof typeof EMPTY;

export default function RegisterScreen() {
  const flow = useAuthFlow();
  const [values, setValues] = useState(EMPTY);
  const [level, setLevel] = useState<Level | null>(null);
  const [errors, setErrors] = useState<Partial<Record<Name | 'level', string>>>({});
  const lastName = useRef<TextInput>(null);
  const email = useRef<TextInput>(null);
  const password = useRef<TextInput>(null);

  const bind = (name: Name) => ({
    value: values[name],
    onChangeText: (text: string) => {
      setValues((now) => ({ ...now, [name]: text }));
      setErrors((now) => ({ ...now, [name]: undefined }));
    },
    error: errors[name],
    editable: !flow.busy,
  });

  const submit = () => {
    const found: typeof errors = {};
    if (!values.firstName.trim()) found.firstName = 'Enter your first name.';
    if (!values.lastName.trim()) found.lastName = 'Enter your last name.';
    if (!isEmail(values.email)) found.email = 'Enter a full email address, like name@gmail.com.';
    if (values.password.length < 8) found.password = 'Use at least 8 characters.';
    if (!level) found.level = 'Choose one. You can change it later.';
    setErrors(found);
    if (Object.keys(found).length || !level) return haptics.error();
    void flow.register({
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim(),
      password: values.password,
      level,
    });
  };

  return (
    <Screen>
      <Wordmark />
      <Title style={styles.title}>Create a free account</Title>
      <Body style={styles.lede}>No card needed.</Body>
      <OtherWays busy={flow.busy} onGoogle={flow.google} onApple={flow.apple} />
      <View style={styles.form}>
        <Field label="First name" autoComplete="given-name" textContentType="givenName" returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => lastName.current?.focus()} {...bind('firstName')} />
        <Field ref={lastName} label="Last name" autoComplete="family-name" textContentType="familyName" returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => email.current?.focus()} {...bind('lastName')} />
        <Field
          ref={email}
          label="Email"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="username"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => password.current?.focus()}
          {...bind('email')}
        />
        <Field ref={password} label="Password" hint="At least 8 characters" password autoCapitalize="none" autoComplete="new-password" textContentType="newPassword" {...bind('password')} />
        <Choice
          even
          label="How would you rate yourself?"
          items={LEVELS}
          value={level}
          onChange={(next) => {
            setLevel(next);
            setErrors((now) => ({ ...now, level: undefined }));
          }}
          error={errors.level}
          disabled={flow.busy !== null}
        />
        <Problem>{flow.error}</Problem>
        <Button onPress={submit} disabled={flow.busy !== null} busy={flow.busy === 'form' && 'Creating your account'}>
          Create my account
        </Button>
        <TermsNote action="signing up" />
      </View>
      <Switcher question="Already have one?" answer="Log in" onPress={() => router.replace('/(auth)/login')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 40, lineHeight: 44, letterSpacing: -1.4, marginTop: 24 },
  lede: { fontSize: 17, marginTop: 8, marginBottom: 20 },
  form: { gap: 18 },
});
