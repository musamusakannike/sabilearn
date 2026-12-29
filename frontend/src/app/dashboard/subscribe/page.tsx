'use client';

import React, { useCallback } from 'react';
import { paymentApi } from '@/lib/api';
import { formatKobo } from '@/lib/money';
import { formatDate } from '@/lib/time';
import { PaymentStatus } from '@/lib/types';
import { SUBSCRIPTION_PRICE_KOBO, useCheckout } from '@/lib/useCheckout';
import { useLoad } from '@/lib/useLoad';
import Page from '@/components/app/Page';
import { ErrorState, Skeleton } from '@/components/app/States';

/* Must match FREE_PLAN and SUBSCRIBER_PLAN in courseQuota.middleware.ts and studyToolLimit.middleware.ts. */
const COMPARE = [
  { what: 'Paid courses', free: 'Bought one at a time', all: 'All of them' },
  { what: 'Quizzes and courses from your notes', free: '2 a month', all: '5 a day' },
  { what: 'Pages of notes at once', free: '20', all: '300' },
  { what: 'Summaries and questions', free: '10 a day', all: '50 a day' },
];

export default function SubscribePage() {
  const { data, failure, reload } = useLoad(useCallback(async () => (await paymentApi.me()).data.data as PaymentStatus, []));
  const { busy, error, start } = useCheckout();

  const plan = data?.subscription;
  const active = plan?.status === 'active';
  const manual = plan?.billingType === 'manual';
  const canPay = Boolean(data) && (!active || manual);

  return (
    <Page narrow title="All-access" intro="Every paid course, and more from your own notes.">
      {failure !== null && <ErrorState title="Your plan did not load" onRetry={reload} />}
      {failure === null && !data && <Skeleton className="h-28" />}

      {active && (
        <section className="on-violet rounded-md bg-(--brand-violet) p-6 text-white">
          <h2 className="font-headline text-2xl font-bold">You have all-access</h2>
          {plan?.currentPeriodEnd && (
            <p className="mt-2 text-lg">
              {manual ? 'It ends' : 'It renews'} on {formatDate(plan.currentPeriodEnd)}.
              {manual && ' It does not renew by itself. Pay again any time before then and you keep access without a gap.'}
            </p>
          )}
        </section>
      )}
      {plan?.status === 'expired' && <p className="text-lg font-semibold text-(--danger-text)">Your all-access has ended. Pay again to get it back.</p>}
      {plan?.status === 'past_due' && <p className="text-lg font-semibold text-(--danger-text)">Your last card payment did not go through. Pay again to get access back.</p>}

      <table className="mt-10 w-full text-left text-(--ink-900)">
        <caption className="sr-only">What each plan includes</caption>
        <thead>
          <tr className="border-b-2 align-bottom [--rule:var(--ink-900)]">
            <td className="pb-3" />
            <th scope="col" className="w-1/4 px-2 pb-3 font-semibold">
              Free
            </th>
            <th scope="col" className="w-1/4 rounded-t bg-(--brand-violet-100) px-3 py-3 font-semibold">
              All-access
            </th>
          </tr>
        </thead>
        <tbody>
          {COMPARE.map((row) => (
            <tr key={row.what} className="border-b">
              <th scope="row" className="py-3.5 pr-3 font-normal">
                {row.what}
              </th>
              <td className="px-2 py-3.5">{row.free}</td>
              <td className="bg-(--brand-violet-100) px-3 py-3.5 font-semibold">{row.all}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {canPay && (
        <section aria-labelledby="pay-title" className="mt-12">
          <h2 id="pay-title" className="font-headline text-4xl font-bold tracking-tight text-(--ink-900)">
            {formatKobo(SUBSCRIPTION_PRICE_KOBO)} <span className="text-2xl">a month</span>
          </h2>
          <div className="mt-6 grid gap-8 sm:grid-cols-2">
            <div className="flex flex-col">
              <h3 className="font-headline text-xl font-bold text-(--ink-900)">Transfer or USSD</h3>
              <p className="mt-1 mb-4">Lasts 30 days. It does not renew, so nothing is taken later.</p>
              <button type="button" onClick={() => start('manual')} disabled={busy !== null} className="btn btn-gold mt-auto">
                {busy === 'manual' ? 'Opening payment page' : active ? 'Pay for 30 more days' : 'Pay by transfer or USSD'}
              </button>
            </div>
            <div className="flex flex-col">
              <h3 className="font-headline text-xl font-bold text-(--ink-900)">Card</h3>
              <p className="mt-1 mb-4">Renews every month until you cancel.</p>
              <button type="button" onClick={() => start('recurring')} disabled={busy !== null} className="btn btn-outline mt-auto">
                {busy === 'recurring' ? 'Opening payment page' : 'Pay by card'}
              </button>
            </div>
          </div>
          {error && (
            <p role="alert" className="mt-5 font-semibold text-(--danger-text)">
              {error}
            </p>
          )}
          <p className="mt-6">Only want one course? You can buy it on its own page and keep it. To cancel a card plan, email <a href="mailto:info@sabilearn.online" className="text-link">info@sabilearn.online</a>.</p>
        </section>
      )}
    </Page>
  );
}
