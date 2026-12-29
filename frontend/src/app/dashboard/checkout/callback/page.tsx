'use client';

import React, { Suspense, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { paymentApi } from '@/lib/api';
import { VerifyResponse } from '@/lib/types';
import { useLoad } from '@/lib/useLoad';
import Page from '@/components/app/Page';
import { ErrorState, Skeleton } from '@/components/app/States';

const CHECK_AGAIN_MS = 5000;

const SUPPORT = (
  <a href="mailto:info@sabilearn.online" className="text-link">
    info@sabilearn.online
  </a>
);

function Payment({ reference }: { reference: string }) {
  const { data, failure, reload } = useLoad(useCallback(async () => (await paymentApi.verify(reference)).data.data as VerifyResponse, [reference]));
  const pending = data !== null && data.status !== 'success' && data.status !== 'failed';

  // Transfers can take a minute to arrive, so keep asking while this page is open.
  useEffect(() => {
    if (!pending) return;
    const timer = setInterval(reload, CHECK_AGAIN_MS);
    return () => clearInterval(timer);
  }, [pending, reload]);

  const courses = (label: string, gold: boolean) => (
    <Link href="/dashboard/courses" className={`btn mt-7 ${gold ? 'btn-gold' : 'btn-outline'}`}>
      {label}
    </Link>
  );

  if (failure !== null && !data) {
    return (
      <Page narrow title="We could not check your payment">
        <ErrorState title="No answer from the server" onRetry={reload}>
          If money left your account, do not pay again. Email {SUPPORT} with this reference: {reference}
        </ErrorState>
      </Page>
    );
  }
  if (!data) {
    return (
      <Page narrow title="Checking your payment">
        <div role="status">
          <span className="sr-only">Checking</span>
          <Skeleton className="h-24" />
        </div>
      </Page>
    );
  }
  if (data.status === 'success') {
    return (
      <Page narrow title="Payment received" intro={data.type === 'subscription' ? 'You now have all-access. Every paid course is open.' : 'The course is yours. It is open now.'}>
        {courses('Go to courses', true)}
      </Page>
    );
  }
  if (pending) {
    return (
      <Page narrow title="Waiting for your payment" intro="Your bank has not confirmed it yet. We check every few seconds, and you can also leave this page and come back.">
        <p>
          Taking more than a few minutes? Email {SUPPORT} with this reference: <span className="font-semibold wrap-anywhere text-(--ink-900)">{reference}</span>
        </p>
        {courses('Go to courses', false)}
      </Page>
    );
  }
  return (
    <Page narrow title="The payment did not go through" intro="Nothing was unlocked. If money left your account, email us before paying again.">
      <p>
        {SUPPORT}, with this reference: <span className="font-semibold wrap-anywhere text-(--ink-900)">{reference}</span>
      </p>
      {courses('Back to courses', false)}
    </Page>
  );
}

function Callback() {
  const params = useSearchParams();
  const reference = params.get('reference') || params.get('trxref');
  if (reference) return <Payment reference={reference} />;
  return (
    <Page narrow title="There is no payment to check" intro="This page opens after you pay.">
      <Link href="/dashboard/courses" className="btn btn-gold">
        Go to courses
      </Link>
    </Page>
  );
}

export default function CheckoutCallbackPage() {
  return (
    <Suspense>
      <Callback />
    </Suspense>
  );
}
