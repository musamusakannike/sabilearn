import React, { useCallback, useState } from 'react';
import { Linking, Platform, StyleSheet, View } from 'react-native';
import { color, radius } from '@/theme';
import { paymentApi } from '@/lib/api';
import { formatDate } from '@/lib/time';
import type { PaymentStatus } from '@/lib/types';
import { useLoad } from '@/lib/useLoad';
import { useIapPurchase } from '@/hooks/useIapPurchase';
import { usePaystackPurchase } from '@/hooks/usePaystackPurchase';
import Button from '@/components/app/Button';
import Screen from '@/components/app/Screen';
import { ErrorState, LoadingRows, Problem } from '@/components/app/States';
import { Body, Heading, Small, Strong, Subheading, TextLink, Title } from '@/components/app/Text';

const IOS = Platform.OS === 'ios';
const WEB = Platform.OS === 'web';

/* Must match FREE_PLAN and SUBSCRIBER_PLAN in the server's courseQuota and studyToolLimit middleware. */
const COMPARE = [
  { what: 'Paid courses', free: IOS ? 'Not included' : 'Bought one at a time', all: 'All of them' },
  { what: 'Quizzes and courses from your notes', free: '2 a month', all: '5 a day' },
  { what: 'Pages of notes at once', free: '20', all: '300' },
  { what: 'Summaries and questions', free: '10 a day', all: '50 a day' },
];

export default function PlanScreen() {
  const { data, failure, reload, refresh, refreshing } = useLoad(useCallback(async () => (await paymentApi.me()).data.data as PaymentStatus, []));
  const [bought, setBought] = useState(false);
  const plan = data?.subscription;
  const active = plan?.status === 'active';
  const apple = plan?.billingType === 'iap';
  const manual = plan?.billingType === 'manual';
  const done = () => {
    setBought(true);
    reload();
  };

  return (
    <Screen back="/profile" title="All-access" lede="Every paid course, and more from your own notes." onRefresh={refresh} refreshing={refreshing}>
      <View style={styles.page}>
        {failure !== null && !data ? <ErrorState title="Your plan did not load" onRetry={reload} /> : null}
        {failure === null && !data ? <LoadingRows rows={1} label="Loading your plan" /> : null}
        {active ? (
          <View style={styles.active}>
            <Heading tone="white">You have all-access</Heading>
            {plan.currentPeriodEnd ? (
              <Body tone="white">
                {manual ? 'It ends' : 'It renews'} on {formatDate(plan.currentPeriodEnd)}.{manual && !IOS ? ' It does not renew by itself. Pay again any time before then and you keep access without a gap.' : ''}
              </Body>
            ) : null}
          </View>
        ) : null}
        {plan?.status === 'expired' ? <Strong tone="danger">Your all-access has ended. {IOS ? 'Subscribe' : 'Pay'} again to get it back.</Strong> : null}
        {plan?.status === 'past_due' ? <Strong tone="danger">Your last payment did not go through. {IOS ? 'Update your payment method in your Apple account settings.' : 'Pay again to get access back.'}</Strong> : null}

        <Compare />

        {IOS && active && apple ? (
          <Button kind="outline" onPress={() => void Linking.openURL('https://apps.apple.com/account/subscriptions')}>
            Manage subscription
          </Button>
        ) : null}
        {data && !active ? IOS ? <AppStore onDone={done} /> : <Paystack onDone={done} /> : null}
        {data && active && manual && !IOS ? <Paystack more onDone={done} /> : null}
        {bought && !active ? <Body accessibilityLiveRegion="polite">Payment received. Your plan can take a minute to change. Pull down to check.</Body> : null}
      </View>
    </Screen>
  );
}

function Compare() {
  return (
    <View role="table" aria-label="What each plan includes" style={styles.table}>
      <View role="row" style={[styles.row, styles.head]}>
        <View role="columnheader" style={styles.what} />
        <Strong role="columnheader" style={styles.free}>
          Free
        </Strong>
        <Strong role="columnheader" style={[styles.all, styles.allHead]}>
          All-access
        </Strong>
      </View>
      {COMPARE.map((row) => (
        <View key={row.what} role="row" style={styles.row}>
          <Body role="rowheader" tone="strong" style={styles.what}>
            {row.what}
          </Body>
          <Body role="cell" style={styles.free}>
            {row.free}
          </Body>
          <Strong role="cell" style={styles.all}>
            {row.all}
          </Strong>
        </View>
      ))}
    </View>
  );
}

/** iPhones buy through the App Store only, and Apple does not allow any other way to pay to be mentioned there. */
function AppStore({ onDone }: { onDone: () => void }) {
  const { priceString, purchase, restore, reload, busy, loadingOffer, problem } = useIapPurchase();
  const priceMissing = !priceString && !loadingOffer;
  const after = async (work: Promise<boolean>) => {
    if (await work) onDone();
  };
  return (
    <View style={styles.pay}>
      {priceString ? <Title aria-level={2}>{priceString} a month</Title> : null}
      <Button busy={busy ? 'Opening the App Store' : loadingOffer && 'Getting the price'} onPress={() => void (priceMissing ? reload() : after(purchase()))}>
        {priceMissing ? 'Get the price again' : 'Subscribe'}
      </Button>
      <Button kind="outline" disabled={busy} onPress={() => void after(restore())}>
        Restore purchases
      </Button>
      <Problem>{problem || (priceMissing && 'The App Store did not send the price. Check your connection, then try again.') || null}</Problem>
      <Small>It renews every month until you cancel. You can cancel in your Apple account settings, at least 24 hours before the month ends.</Small>
    </View>
  );
}

function Paystack({ more, onDone }: { more?: boolean; onDone: () => void }) {
  const { priceString, purchaseSubscription, busy, problem } = usePaystackPurchase();
  const [way, setWay] = useState<'once' | 'card'>('once');
  const pay = async (next: 'once' | 'card') => {
    setWay(next);
    // In a browser this leaves for the payment page, which comes back to /payment-callback.
    if ((await purchaseSubscription({ recurring: next === 'card' })) && !WEB) onDone();
  };
  return (
    <View style={styles.pay}>
      <Title aria-level={2}>{priceString} a month</Title>
      <View style={styles.way}>
        <Subheading>{WEB ? 'Transfer or USSD' : 'Card, transfer or USSD'}</Subheading>
        <Body>Lasts 30 days. It does not renew, so nothing is taken later.</Body>
        <Button busy={busy && way === 'once' && 'Opening payment page'} disabled={busy} onPress={() => void pay('once')}>
          {more ? 'Pay for 30 more days' : WEB ? 'Pay by transfer or USSD' : 'Pay for 30 days'}
        </Button>
      </View>
      {WEB ? (
        <View style={styles.way}>
          <Subheading>Card</Subheading>
          <Body>Renews every month until you cancel.</Body>
          <Button kind="outline" busy={busy && way === 'card' && 'Opening payment page'} disabled={busy} onPress={() => void pay('card')}>
            Pay by card
          </Button>
        </View>
      ) : null}
      <Problem>{problem}</Problem>
      <Body>
        Only want one course? You can buy it on its own page and keep it. To cancel a card plan, email{' '}
        <TextLink onPress={() => void Linking.openURL('mailto:info@sabilearn.online')}>info@sabilearn.online</TextLink>.
      </Body>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { gap: 26 },
  active: { gap: 6, padding: 20, borderRadius: radius.panel, backgroundColor: color.violet },
  table: { marginTop: 2 },
  row: { flexDirection: 'row', alignItems: 'stretch', borderBottomWidth: 1, borderBottomColor: color.line },
  head: { borderBottomWidth: 2, borderBottomColor: color.ink900 },
  what: { flex: 1.25, paddingVertical: 12, paddingRight: 8 },
  free: { flex: 1, paddingVertical: 12, paddingHorizontal: 8 },
  all: { flex: 1, paddingVertical: 12, paddingHorizontal: 10, backgroundColor: color.violetSoft },
  allHead: { borderTopLeftRadius: radius.control, borderTopRightRadius: radius.control },
  pay: { gap: 14 },
  way: { gap: 8, marginBottom: 10 },
});
