import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import * as haptics from '@/lib/haptics';
import type { User } from '@/lib/types';
import { useAuthStore } from '@/store/auth.store';
import Button from '@/components/app/Button';
import Choice from '@/components/app/Choice';
import Field from '@/components/app/Field';
import { Problem } from '@/components/app/States';
import { Body } from '@/components/app/Text';

const LEVELS: { value: User['level']; label: string }[] = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

export default function DetailsForm({ user }: { user: User }) {
  const updateProfile = useAuthStore((state) => state.updateProfile);
  const initial = { firstName: user.firstName ?? '', lastName: user.lastName ?? '', level: user.level ?? 'beginner' };
  const [saved, setSaved] = useState(initial);
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [problem, setProblem] = useState('');
  const changed = form.firstName !== saved.firstName || form.lastName !== saved.lastName || form.level !== saved.level;

  const set = (part: Partial<typeof form>) => {
    setForm({ ...form, ...part });
    setDone(false);
    setProblem('');
  };

  const save = async () => {
    if (!form.firstName.trim()) return setProblem('Enter your first name.');
    setSaving(true);
    const next = { ...form, firstName: form.firstName.trim(), lastName: form.lastName.trim() };
    const result = await updateProfile(next);
    setSaving(false);
    if (!result.success) {
      haptics.error();
      return setProblem(result.error || 'Your changes were not saved. Please try again.');
    }
    haptics.success();
    setForm(next);
    setSaved(next);
    setDone(true);
  };

  return (
    <View style={styles.form}>
      <Field label="First name" value={form.firstName} onChangeText={(firstName) => set({ firstName })} autoComplete="given-name" textContentType="givenName" autoCapitalize="words" />
      <Field label="Last name" value={form.lastName} onChangeText={(lastName) => set({ lastName })} autoComplete="family-name" textContentType="familyName" autoCapitalize="words" />
      <Choice label="Your level" even value={form.level} onChange={(level) => set({ level })} items={LEVELS} />
      <Problem>{problem}</Problem>
      <Button disabled={!changed} busy={saving && 'Saving'} onPress={() => void save()}>
        Save changes
      </Button>
      {done ? (
        <Body accessibilityLiveRegion="polite" tone="success">
          Changes saved.
        </Body>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ form: { gap: 18 } });
