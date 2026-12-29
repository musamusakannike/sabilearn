'use client';

import { useState } from 'react';
import { paymentApi } from './api';
import { errorMessage } from './person';

export type CheckoutKind = 'course' | 'manual' | 'recurring';

export const SUBSCRIPTION_PRICE_KOBO = Number(process.env.NEXT_PUBLIC_SUBSCRIPTION_PRICE_KOBO || 300000);

/** Starts a payment and leaves for the Paystack page. */
export function useCheckout(courseId?: string) {
  const [busy, setBusy] = useState<CheckoutKind | null>(null);
  const [error, setError] = useState<string | null>(null);

  const start = async (kind: CheckoutKind) => {
    setError(null);
    setBusy(kind);
    try {
      const request =
        kind === 'course' && courseId
          ? paymentApi.initializeCoursePurchase(courseId)
          : kind === 'manual'
            ? paymentApi.initializeManualSubscription()
            : paymentApi.initializeSubscription();
      const url = (await request).data.data?.authorizationUrl;
      if (!url) throw new Error('No payment link');
      window.location.href = url;
    } catch (failure) {
      setError(errorMessage(failure, 'The payment page did not open. You have not been charged. Try again.'));
      setBusy(null);
    }
  };

  return { busy, error, start };
}
