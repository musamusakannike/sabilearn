import { useCallback, useEffect, useState } from 'react';

import Purchases, { PurchasesPackage } from 'react-native-purchases';
import { useAuthStore } from '@/store/auth.store';
import { paymentApi } from '@/lib/api';
import { appUserId, configurePurchases, IAP_ENTITLEMENT, identifyPurchasesUser } from '@/lib/iap';
import * as haptics from '@/lib/haptics';

function apiErrorMessage(err: unknown, fallback: string): string {
  const errorObj = err as { response?: { data?: { message?: string } }; message?: string; userCancelled?: boolean };
  if (errorObj?.userCancelled) return '';
  return errorObj?.response?.data?.message || fallback;
}

export function useIapPurchase() {
  const user = useAuthStore((s) => s.user);
  const uid = appUserId(user);
  const [pkg, setPkg] = useState<PurchasesPackage | null>(null);
  const [priceString, setPriceString] = useState<string | null>(null);
  const [loadingOffer, setLoadingOffer] = useState(true);
  const [busy, setBusy] = useState(false);
  /** What went wrong last, for the screen to show next to its buttons. */
  const [problem, setProblem] = useState('');
  const [configured, setConfigured] = useState(false);

  const loadOffering = useCallback(async () => {
    try {
      const ok = await configurePurchases();
      setConfigured(ok);
      if (!ok) {
        setPkg(null);
        setPriceString(null);
        return;
      }
      if (uid) await identifyPurchasesUser(uid);
      const offerings = await Purchases.getOfferings();
      const monthly =
        offerings.current?.monthly ??
        offerings.current?.availablePackages.find((p) => p.packageType === 'MONTHLY') ??
        offerings.current?.availablePackages[0] ??
        null;
      setPkg(monthly);
      setPriceString(monthly?.product.priceString ?? null);
    } catch (err) {
      console.warn('[IAP] offerings failed', err);
      setPkg(null);
    } finally {
      setLoadingOffer(false);
    }
  }, [uid]);

  useEffect(() => {
    // Nothing is set until the App Store has answered, so this does not render twice.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadOffering();
  }, [loadOffering]);

  const reload = useCallback(() => {
    setProblem('');
    setLoadingOffer(true);
    return loadOffering();
  }, [loadOffering]);

  const syncServer = useCallback(async () => {
    const res = await paymentApi.syncIap();
    return res.data?.data;
  }, []);

  const purchase = useCallback(async (): Promise<boolean> => {
    if (!uid) {
      setProblem('Sign in to subscribe.');
      return false;
    }
    if (!pkg) {
      setProblem('The App Store did not answer. Check your connection, then try again.');
      return false;
    }
    setProblem('');
    setBusy(true);
    try {
      await identifyPurchasesUser(uid);
      const { customerInfo } = await Purchases.purchasePackage(pkg);
      const entitled = typeof customerInfo.entitlements.active[IAP_ENTITLEMENT] !== 'undefined';
      if (entitled) {
        await syncServer();
        haptics.success();
        return true;
      }
      setProblem('The App Store did not confirm the payment. If you were charged, tap Restore purchases.');
      return false;
    } catch (err) {
      const cancelled = (err as { userCancelled?: boolean })?.userCancelled;
      if (cancelled) return false;
      haptics.error();
      setProblem(apiErrorMessage(err, 'Please try again.'));
      return false;
    } finally {
      setBusy(false);
    }
  }, [pkg, syncServer, uid]);

  const restore = useCallback(async (): Promise<boolean> => {
    if (!uid) {
      setProblem('Sign in to restore purchases.');
      return false;
    }
    setProblem('');
    setBusy(true);
    try {
      await identifyPurchasesUser(uid);
      const info = await Purchases.restorePurchases();
      const entitled = typeof info.entitlements.active[IAP_ENTITLEMENT] !== 'undefined';
      await syncServer();
      if (entitled) {
        haptics.success();
        return true;
      }
      setProblem('There is no active subscription on this Apple account.');
      return false;
    } catch (err) {
      haptics.error();
      setProblem(apiErrorMessage(err, 'Please try again.'));
      return false;
    } finally {
      setBusy(false);
    }
  }, [syncServer, uid]);

  return {
    problem,
    pkg,
    priceString,
    loadingOffer,
    busy,
    configured,
    purchase,
    restore,
    reload,
  };
}
