import React from 'react';
import Link from 'next/link';
import { formatKobo } from '@/lib/money';

const PRICE_KOBO = Number(process.env.NEXT_PUBLIC_SUBSCRIPTION_PRICE_KOBO || 0);

/* Limits come from FREE_PLAN and SUBSCRIBER_PLAN in
   server/src/middlewares/courseQuota.middleware.ts. Change both together. */
const ROWS = [
  { label: 'Quizzes and courses made from your notes', free: '2 a month', paid: '5 a day' },
  { label: 'Pages you can add at once', free: '20', paid: '300' },
  { label: 'Of those, scanned or handwritten', free: '20', paid: '150' },
  { label: 'Ready-made quizzes', free: 'All of them', paid: 'All of them' },
  { label: 'Free courses', free: 'All of them', paid: 'All of them' },
  { label: 'Paid courses', free: 'Buy one at a time', paid: 'All included' },
];

export default function Pricing({ allCoursesFree }: { allCoursesFree: boolean }) {
  return (
    <section id="pricing" className="bg-(--surface-card) py-20 text-(--ink-900) lg:py-32">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
        <h2 className="max-w-4xl text-4xl leading-[0.98] font-extrabold sm:text-5xl lg:text-7xl">
          Start free. {PRICE_KOBO > 0 ? `Pay ${formatKobo(PRICE_KOBO)}` : 'Upgrade'} when exams get close.
        </h2>

        {/* On phones each row becomes a label above two values. The roles keep it a table for screen readers. */}
        <table role="table" className="mt-12 w-full border-collapse text-left max-sm:block lg:mt-16">
          <caption className="sr-only">What you get on the free plan and with all-access</caption>
          <thead role="rowgroup" className="max-sm:block">
            <tr role="row" className="border-b-2 align-bottom [--rule:var(--ink-900)] max-sm:grid max-sm:grid-cols-2 max-sm:items-end">
              <td className="w-[44%] max-sm:hidden" />
              <th role="columnheader" scope="col" className="pr-3 pb-5 font-normal sm:w-[28%]">
                <span className="block text-lg font-semibold">Free</span>
                <span className="font-headline text-[1.75rem] font-extrabold tracking-tight sm:text-4xl lg:text-6xl">₦0</span>
              </th>
              <th role="columnheader" scope="col" className="bg-(--brand-gold) px-3 py-5 font-normal sm:w-[28%] sm:px-4 lg:px-7">
                <span className="block text-lg font-semibold">All-access</span>
                {PRICE_KOBO > 0 && (
                  <>
                    <span className="font-headline text-[1.75rem] font-extrabold tracking-tight sm:text-4xl lg:text-6xl">{formatKobo(PRICE_KOBO)}</span>{' '}
                    <span className="inline-block">a month</span>
                  </>
                )}
              </th>
            </tr>
          </thead>
          <tbody role="rowgroup" className="text-base max-sm:block lg:text-lg">
            {ROWS.map((row) => (
              <tr key={row.label} role="row" className="border-b max-sm:grid max-sm:grid-cols-2">
                <th role="rowheader" scope="row" className="py-4 pr-6 font-normal max-sm:col-span-2 max-sm:pb-2 max-sm:text-(--ink-700)">
                  {row.label}
                </th>
                <td role="cell" className="py-4 pr-3 font-semibold max-sm:pt-2">
                  {row.free}
                </td>
                <td role="cell" className="bg-(--brand-gold-100) px-3 py-4 font-semibold max-sm:pt-2 sm:px-4 lg:px-7">
                  {row.paid}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <p className="max-w-[60ch] leading-relaxed text-(--ink-700)">
            Pay by card, or by bank transfer or USSD if you would rather not use one. Transfer and USSD payments last 30 days
            and do not renew by themselves.
            {allCoursesFree && ' Every course in the catalogue is free right now.'}
          </p>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
            <Link prefetch={false} href="/auth/register" className="btn btn-ink">
              Create a free account
            </Link>
            <Link prefetch={false} href="/dashboard/subscribe" className="text-link inline-flex min-h-11 items-center">
              Get all-access
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
