import { useCallback, useState } from 'react';
import { Platform } from 'react-native';
import { usePaystack } from 'react-native-paystack-webview';
import { useAuthStore } from '@/store/auth.store';
import { paymentApi } from '@/lib/api';
import { formatKobo, isPaystackConfigured, koboToNaira, SUBSCRIPTION_AMOUNT_KOBO } from '@/lib/paystack';
import * as haptics from '@/lib/haptics';

function apiErrorMessage(err: unknown, fallback: string): string {
  const errorObj = err as { response?: { data?: { message?: string } }; message?: string };
  return errorObj?.response?.data?.message || fallback;
}

export function usePaystackPurchase() {
  const user = useAuthStore((s) => s.user);
  const paystackContext = usePaystack();
  const popup = paystackContext?.popup;
  const [busy, setBusy] = useState(false);
  /** What went wrong last, for the screen to show next to its buttons. */
  const [problem, setProblem] = useState('');

  const priceString = formatKobo(SUBSCRIPTION_AMOUNT_KOBO);

  const complete = useCallback(async (reference: string): Promise<boolean> => {
    const res = await paymentApi.verify(reference);
    const status = res.data?.data?.status;
    if (status === 'success') {
      haptics.success();
      return true;
    }
    if (status === 'pending') {
      setProblem('This payment is not confirmed yet. Check again in a few minutes.');
      return false;
    }
    setProblem('The payment did not go through.');
    return false;
  }, []);

  const checkout = useCallback(
    async (opts: { email: string; amountKobo: number; reference: string }): Promise<boolean> => {
      return new Promise((resolve) => {
        if (!popup) {
          setProblem('The payment page did not open. Try again.');
          resolve(false);
          return;
        }
        popup.checkout({
          email: opts.email,
          amount: koboToNaira(opts.amountKobo),
          reference: opts.reference,
          metadata: {
            platform: Platform.OS,
            source: 'mobile',
          },
          onSuccess: () => {
            void complete(opts.reference).then(resolve);
          },
          onCancel: () => resolve(false),
          onError: (err) => {
            haptics.error();
            setProblem(err?.message || 'The payment page did not open. Try again.');
            resolve(false);
          },
        });
      });
    },
    [complete, popup]
  );

  const purchaseSubscription = useCallback(
    async (opts?: { recurring?: boolean }): Promise<boolean> => {
      if (!user?.email) {
        setProblem('Sign in to subscribe.');
        return false;
      }
      if (!isPaystackConfigured()) {
        setProblem('Payments are not available in this version of the app.');
        return false;
      }
      setProblem('');
      setBusy(true);
      try {
        if (Platform.OS === 'web') {
          // Web implementation matches frontend: redirect browser to Paystack authorizationUrl
          const res = opts?.recurring
            ? await paymentApi.initializeSubscription()
            : await paymentApi.initializeManualSubscription();
          const authorizationUrl = res.data?.data?.authorizationUrl;
          if (authorizationUrl && typeof window !== 'undefined') {
            window.location.href = authorizationUrl;
            return true;
          }
          throw new Error('Payment gateway did not return an authorization URL.');
        }

        const res = await paymentApi.initializeManualSubscription({ clientCheckout: true });
        const { reference, amount } = res.data.data;
        return await checkout({
          email: user.email,
          amountKobo: amount ?? SUBSCRIPTION_AMOUNT_KOBO,
          reference,
        });
      } catch (err) {
        haptics.error();
        setProblem(apiErrorMessage(err, 'Please try again.'));
        return false;
      } finally {
        if (Platform.OS !== 'web') {
          setBusy(false);
        }
      }
    },
    [checkout, user?.email]
  );

  const purchaseCourse = useCallback(
    async (courseId: string, amountKobo: number): Promise<boolean> => {
      if (!user?.email) {
        setProblem('Sign in to buy this course.');
        return false;
      }
      if (!isPaystackConfigured()) {
        setProblem('Payments are not available in this version of the app.');
        return false;
      }
      setProblem('');
      setBusy(true);
      try {
        if (Platform.OS === 'web') {
          // Web implementation matches frontend: redirect browser to Paystack authorizationUrl
          const res = await paymentApi.initializeCoursePurchase(courseId);
          const authorizationUrl = res.data?.data?.authorizationUrl;
          if (authorizationUrl && typeof window !== 'undefined') {
            window.location.href = authorizationUrl;
            return true;
          }
          throw new Error('Payment gateway did not return an authorization URL.');
        }

        const res = await paymentApi.initializeCoursePurchase(courseId, { clientCheckout: true });
        const { reference, amount } = res.data.data;
        return await checkout({
          email: user.email,
          amountKobo: amount ?? amountKobo,
          reference,
        });
      } catch (err) {
        haptics.error();
        setProblem(apiErrorMessage(err, 'Please try again.'));
        return false;
      } finally {
        if (Platform.OS !== 'web') {
          setBusy(false);
        }
      }
    },
    [checkout, user?.email]
  );

  return {
    problem,
    busy,
    priceString,
    purchaseSubscription,
    purchaseCourse,
  };
}
