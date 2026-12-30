import React, { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { paymentApi } from '@/lib/api';
import { displayName } from '@/lib/person';
import type { PaymentStatus } from '@/lib/types';
import { useLoad } from '@/lib/useLoad';
import { useAuthStore } from '@/store/auth.store';
import Avatar from '@/components/app/Avatar';
import Row, { List } from '@/components/app/Row';
import Screen from '@/components/app/Screen';
import { useConfirm } from '@/components/app/Sheet';
import { Body, Heading } from '@/components/app/Text';

export default function YouScreen() {
  const { user, logout, fetchMe } = useAuthStore();
  const [ask, dialog] = useConfirm();
  const [leaving, setLeaving] = useState(false);
  const { data: payment, refresh, refreshing } = useLoad(
    useCallback(async () => {
      const [status] = await Promise.all([paymentApi.me(), fetchMe().catch(() => {})]);
      return status.data.data as PaymentStatus;
    }, [fetchMe])
  );

  const leave = async () => {
    if (!(await ask({ title: 'Log out?', body: 'Your courses and progress stay in your account.', yes: 'Log out', no: 'Stay logged in' }))) return;
    setLeaving(true);
    await logout();
    router.replace('/(auth)/login');
  };

  return (
    <Screen inTabs title="You" onRefresh={refresh} refreshing={refreshing}>
      <View style={styles.person}>
        <Avatar person={user} size={76} />
        <View style={styles.words}>
          <Heading>{displayName(user)}</Heading>
          <Body>{user?.email}</Body>
        </View>
      </View>
      <List>
        <Row title="Settings" detail="Your details, photo and what we send you" onPress={() => router.push('/settings')} />
        <Row title="Plan and payment" value={payment ? (payment.subscription?.status === 'active' ? 'All-access' : 'Free') : undefined} onPress={() => router.push('/subscribe')} />
        <Row title="Leaderboard" onPress={() => router.push('/leaderboard')} />
        <Row title="Notifications" onPress={() => router.push('/notifications')} />
        <Row title="Privacy policy" onPress={() => router.push('/privacy')} />
        <Row title="Terms of service" onPress={() => router.push('/terms')} />
        <Row title={leaving ? 'Logging out' : 'Log out'} opens={false} onPress={() => void (leaving || leave())} />
      </List>
      {dialog}
    </Screen>
  );
}

const styles = StyleSheet.create({
  person: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 26 },
  words: { flex: 1, minWidth: 0 },
});
