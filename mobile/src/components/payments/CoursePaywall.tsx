import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useIapPurchase } from '@/hooks/useIapPurchase';
import { usePaystackPurchase } from '@/hooks/usePaystackPurchase';
import { color } from '@/theme';
import { formatKobo } from '@/lib/paystack';
import type { Course } from '@/lib/types';
import Button from '@/components/app/Button';
import Sheet from '@/components/app/Sheet';
import { Problem } from '@/components/app/States';
import { Body, Small, Subheading } from '@/components/app/Text';

interface PaywallProps {
  course: Course;
  open: boolean;
  onClose: () => void;
  onUnlocked: () => void;
}

/** iPhones buy through the App Store only, and Apple does not allow any other way to pay to be mentioned there. */
export default function CoursePaywall(props: PaywallProps) {
  return Platform.OS === 'ios' ? <AppStore {...props} /> : <Paystack {...props} />;
}

function AppStore({ course, open, onClose, onUnlocked }: PaywallProps) {
  const { priceString, purchase, restore, reload, busy, loadingOffer, problem } = useIapPurchase();
  const priceMissing = !priceString && !loadingOffer;
  const after = async (work: Promise<boolean>) => {
    if (await work) onUnlocked();
  };
  return (
    <Sheet open={open} onClose={onClose} title="This is a paid course">
      <View style={styles.part}>
        <Body>{course.title} comes with all-access, which opens every paid course.</Body>
        <Button busy={busy ? 'Opening the App Store' : loadingOffer && 'Getting the price'} onPress={() => void (priceMissing ? reload() : after(purchase()))}>
          {priceString ? `Subscribe, ${priceString} a month` : 'Get the price again'}
        </Button>
        <Button kind="outline" disabled={busy} onPress={() => void after(restore())}>
          Restore purchases
        </Button>
        <Small>It renews every month until you cancel. You can cancel in your Apple account settings, at least 24 hours before the month ends.</Small>
        <Problem>{problem || (priceMissing && 'The App Store did not send the price. Check your connection, then try again.') || null}</Problem>
      </View>
    </Sheet>
  );
}

function Paystack({ course, open, onClose, onUnlocked }: PaywallProps) {
  const { priceString, purchaseCourse, purchaseSubscription, busy, problem } = usePaystackPurchase();
  const web = Platform.OS === 'web';
  const after = async (work: Promise<boolean>) => {
    if (await work) onUnlocked();
  };
  return (
    <Sheet open={open} onClose={onClose} title="This is a paid course">
      {course.price > 0 ? (
        <View style={[styles.part, styles.first]}>
          <Subheading>This course, {formatKobo(course.price)}</Subheading>
          <Body>Pay once and keep it.</Body>
          <Button busy={busy && 'Opening payment page'} onPress={() => void after(purchaseCourse(course._id, course.price))}>
            Buy this course
          </Button>
        </View>
      ) : null}
      <View style={styles.part}>
        <Subheading>Every paid course, {priceString} a month</Subheading>
        <Body>All-access also lets you make 5 quizzes or courses a day from your notes.</Body>
        <Button kind="outline" disabled={busy} onPress={() => void after(purchaseSubscription())}>
          {web ? 'Pay by transfer or USSD' : 'Get all-access'}
        </Button>
        {web ? (
          <Button kind="outline" disabled={busy} onPress={() => void after(purchaseSubscription({ recurring: true }))}>
            Pay by card
          </Button>
        ) : null}
        <Small>{web ? 'Transfer and USSD last 30 days and do not renew. Card payments renew every month.' : 'It lasts 30 days and does not renew by itself.'}</Small>
        <Problem>{problem}</Problem>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  part: { gap: 10, paddingBottom: 8 },
  first: { paddingBottom: 24, marginBottom: 22, borderBottomWidth: 1, borderBottomColor: color.line },
});
