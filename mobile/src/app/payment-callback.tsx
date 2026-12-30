import React, { useCallback, useEffect } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { paymentApi } from '@/lib/api';
import type { VerifyResponse } from '@/lib/types';
import { useLoad } from '@/lib/useLoad';
import Button from '@/components/app/Button';
import Screen from '@/components/app/Screen';
import { ErrorState, LoadingRows } from '@/components/app/States';
import { Body, Strong, TextLink } from '@/components/app/Text';

const CHECK_AGAIN_MS = 5000;
const toCourses = () => router.replace('/(tabs)/courses');

export default function PaymentCallbackScreen() {
  const params = useLocalSearchParams<{ reference?: string; trxref?: string }>();
  const reference = params.reference || params.trxref;
  if (reference) return <Payment reference={reference} />;
  return (
    <Screen back="/courses" title="There is no payment to check" lede="This page opens after you pay.">
      <Button onPress={toCourses}>Go to courses</Button>
    </Screen>
  );
}

function Payment({ reference }: { reference: string }) {
  const { data, failure, reload } = useLoad(useCallback(async () => (await paymentApi.verify(reference)).data.data as VerifyResponse, [reference]));
  const pending = data !== null && data.status !== 'success' && data.status !== 'failed';

  // Transfers can take a minute to arrive, so keep asking while this page is open.
  useEffect(() => {
    if (!pending) return;
    const timer = setInterval(reload, CHECK_AGAIN_MS);
    return () => clearInterval(timer);
  }, [pending, reload]);

  if (!data) {
    return failure !== null ? (
      <Screen back="/courses" title="We could not check your payment">
        <View style={styles.page}>
          <ErrorState title="No answer from the server" onRetry={reload}>
            If money left your account, do not pay again. Check here first, or email us.
          </ErrorState>
          <Support reference={reference} />
        </View>
      </Screen>
    ) : (
      <Screen back="/courses" title="Checking your payment">
        <LoadingRows rows={1} label="Checking" />
      </Screen>
    );
  }
  if (data.status === 'success') {
    return (
      <Screen back="/courses" title="Payment received" lede={data.type === 'subscription' ? 'You now have all-access. Every paid course is open.' : 'The course is yours. It is open now.'}>
        <Button onPress={toCourses}>Go to courses</Button>
      </Screen>
    );
  }
  return (
    <Screen
      back="/courses"
      title={pending ? 'Waiting for your payment' : 'The payment did not go through'}
      lede={pending ? 'Your bank has not confirmed it yet. We check every few seconds, and you can also leave this page and come back.' : 'Nothing was unlocked. If money left your account, email us before paying again.'}
    >
      <View style={styles.page}>
        <Support reference={reference} />
        <Button kind="outline" onPress={toCourses}>
          {pending ? 'Go to courses' : 'Back to courses'}
        </Button>
      </View>
    </Screen>
  );
}

const Support = ({ reference }: { reference: string }) => (
  <Body>
    Email <TextLink onPress={() => void Linking.openURL(`mailto:info@sabilearn.online?subject=${encodeURIComponent(`Payment ${reference}`)}`)}>info@sabilearn.online</TextLink> with this reference:{' '}
    <Strong selectable>{reference}</Strong>
  </Body>
);

const styles = StyleSheet.create({ page: { gap: 22 } });
