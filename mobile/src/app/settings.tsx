import React, { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '@/store/auth.store';
import DetailsForm from '@/components/account/DetailsForm';
import MessageSettings from '@/components/account/MessageSettings';
import PhotoField from '@/components/account/PhotoField';
import Button from '@/components/app/Button';
import Screen from '@/components/app/Screen';
import { useConfirm } from '@/components/app/Sheet';
import { LoadingRows, Problem } from '@/components/app/States';
import { Body, Heading } from '@/components/app/Text';

const STORE = Platform.OS === 'ios' ? ' It does not cancel a subscription. Cancel that in your Apple account settings too.' : '';

export default function SettingsScreen() {
  const { user, deleteAccount } = useAuthStore();
  const [ask, dialog] = useConfirm();
  const [deleting, setDeleting] = useState(false);
  const [problem, setProblem] = useState('');

  const remove = async () => {
    const sure = await ask({ title: 'Delete your account?', body: `It is deleted straight away, and we cannot bring it back.${STORE}`, yes: 'Delete my account', no: 'Keep my account', danger: true });
    if (!sure) return;
    setProblem('');
    setDeleting(true);
    const result = await deleteAccount();
    setDeleting(false);
    if (result.success) router.replace('/(auth)/login');
    else setProblem(result.error || 'Your account was not deleted. Please try again.');
  };

  return (
    <Screen back="/profile" title="Settings">
      {user ? (
        <View style={styles.page}>
          <View style={styles.part}>
            <PhotoField />
            <DetailsForm key={user._id || user.id} user={user} />
          </View>
          <View style={styles.part}>
            <Heading>What we send you</Heading>
            <MessageSettings />
          </View>
          <View style={styles.part}>
            <Heading>Delete your account</Heading>
            <Body>This cannot be undone.{STORE}</Body>
            <Problem>{problem}</Problem>
            <Button kind="outline" busy={deleting && 'Deleting'} onPress={() => void remove()}>
              Delete my account
            </Button>
          </View>
        </View>
      ) : (
        <LoadingRows label="Loading your settings" />
      )}
      {dialog}
    </Screen>
  );
}

const styles = StyleSheet.create({ page: { gap: 44 }, part: { gap: 16 } });
