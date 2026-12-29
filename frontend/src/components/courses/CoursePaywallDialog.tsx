'use client';

import React from 'react';
import { Course } from '@/lib/types';
import { formatKobo } from '@/lib/money';
import { SUBSCRIPTION_PRICE_KOBO, useCheckout } from '@/lib/useCheckout';
import Dialog from '@/components/app/Dialog';

export default function CoursePaywallDialog({ open, onClose, course }: { open: boolean; onClose: () => void; course: Course }) {
  const { busy, error, start } = useCheckout(course._id);
  return (
    <Dialog open={open} onClose={onClose} title="This is a paid course" description={course.title}>
      <section>
        <h3 className="font-headline text-xl font-bold text-(--ink-900)">This course, {formatKobo(course.price)}</h3>
        <p className="mt-1">Pay once and keep it.</p>
        <button type="button" className="btn btn-gold mt-4 w-full" disabled={busy !== null} onClick={() => start('course')}>
          {busy === 'course' ? 'Opening payment page' : 'Buy this course'}
        </button>
      </section>
      <section className="mt-6 border-t pt-6">
        <h3 className="font-headline text-xl font-bold text-(--ink-900)">Every paid course, {formatKobo(SUBSCRIPTION_PRICE_KOBO)} a month</h3>
        <p className="mt-1">All-access also lets you make 5 quizzes or courses a day from your notes.</p>
        <div className="mt-4 grid gap-3">
          <button type="button" className="btn btn-outline" disabled={busy !== null} onClick={() => start('manual')}>
            {busy === 'manual' ? 'Opening payment page' : 'Pay by transfer or USSD'}
          </button>
          <button type="button" className="btn btn-outline" disabled={busy !== null} onClick={() => start('recurring')}>
            {busy === 'recurring' ? 'Opening payment page' : 'Pay by card'}
          </button>
        </div>
        <p className="mt-3 text-sm">Transfer and USSD last 30 days and do not renew. Card payments renew every month.</p>
      </section>
      {error && (
        <p role="alert" className="mt-4 font-medium text-(--danger-text)">
          {error}
        </p>
      )}
    </Dialog>
  );
}
