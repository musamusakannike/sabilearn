'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Dialog from '@/components/app/Dialog';
import TextField from '@/components/form/TextField';
import PublicShell, { PublicTitle } from '@/components/ui/PublicShell';
import { authApi, userApi } from '@/lib/api';
import { errorMessage } from '@/lib/person';
import { useIsClient } from '@/lib/redirect';
import { useAuthStore } from '@/store/auth.store';

const REASONS = ['No longer using the application', 'Created duplicate account', 'Privacy or data concerns', 'Switched to another platform', 'Technical issues or app bugs', 'Other'];

const H2 = ({ children }: { children: React.ReactNode }) => <h2 className="font-headline text-2xl font-bold tracking-tight text-(--ink-900) sm:text-3xl">{children}</h2>;

export default function DeleteAccountClient({ jsonLd }: { jsonLd: object }) {
  const { user, token, logout } = useAuthStore();
  const signedIn = useIsClient() && Boolean(token && user);
  const [asking, setAsking] = useState(false);
  const [deleted, setDeleted] = useState(false);

  if (deleted) {
    return (
      <PublicShell narrow>
        <PublicTitle>Your account is deleted</PublicTitle>
        <p className="mt-5 text-lg">You are logged out. Thank you for learning with us.</p>
        <Link href="/" className="btn btn-outline mt-8">
          Go to the homepage
        </Link>
      </PublicShell>
    );
  }

  return (
    <PublicShell narrow jsonLd={jsonLd}>
      <PublicTitle>Delete your SabiLearn account</PublicTitle>
      <p className="mt-5 max-w-[56ch] text-lg">You can delete your account and personal data at any time. It cannot be undone.</p>

      <section className="mt-10">
        <H2>Delete it now</H2>
        {signedIn ? (
          <>
            <p className="mt-3 wrap-anywhere">
              You are logged in as <strong className="font-semibold text-(--ink-900)">{user?.email}</strong>. Your account goes straight away.
            </p>
            <button type="button" onClick={() => setAsking(true)} className="btn btn-danger mt-5">
              Delete my account
            </button>
          </>
        ) : (
          <>
            <p className="mt-3">Log in first, so we know the account is yours. It is then deleted straight away.</p>
            <Link prefetch={false} href="/auth/login?redirect=/delete-account" className="btn btn-gold mt-5">
              Log in to delete
            </Link>
          </>
        )}
      </section>

      <section className="mt-14">
        <H2>Cannot log in?</H2>
        <p className="mt-3">Send us the email you signed up with. We finish these requests within 7 business days.</p>
        <RequestForm email={signedIn ? (user?.email ?? '') : ''} />
      </section>

      <section className="mt-14">
        <H2>What is deleted, and what is kept</H2>
        <table className="mt-5 w-full text-left align-top">
          <tbody>
            {[
              ['Deleted', 'Your name, email, password, level and photo. Quiz scores, course progress and streak. AI history and conversations. Notification settings for your devices.'],
              ['Kept', 'Payment records, for as long as tax and audit law requires. Totals that cannot be linked to you.'],
              ['App stores', 'Deleting your account does not cancel a subscription bought through Google Play or the App Store. Cancel it in the store too.'],
            ].map(([name, text]) => (
              <tr key={name} className="border-t align-top max-sm:block max-sm:py-4">
                <th scope="row" className="w-40 py-4 pr-6 font-semibold text-(--ink-900) max-sm:block max-sm:w-auto max-sm:p-0">
                  {name}
                </th>
                <td className="py-4 max-sm:block max-sm:p-0 max-sm:pt-1">{text}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-6">
          Questions about your data? Email{' '}
          <a href="mailto:info@sabilearn.online" className="text-link">
            info@sabilearn.online
          </a>
          .
        </p>
      </section>

      <DeleteDialog
        open={asking}
        email={user?.email ?? ''}
        onClose={() => setAsking(false)}
        onDeleted={() => {
          logout();
          setAsking(false);
          setDeleted(true);
        }}
      />
    </PublicShell>
  );
}

function RequestForm({ email: known }: { email: string }) {
  const [typed, setTyped] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [sure, setSure] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [reply, setReply] = useState('');
  const email = typed ?? known;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSending(true);
    setError('');
    try {
      const response = await authApi.requestAccountDeletion(email, reason);
      setReply(response.data?.message || 'If an account exists for that email, we have sent instructions to it.');
    } catch (failure) {
      setError(errorMessage(failure, 'Your request was not sent. Try again, or email info@sabilearn.online.'));
    } finally {
      setSending(false);
    }
  };

  if (reply) {
    return (
      <p role="status" className="mt-5 rounded-md bg-(--success-100) p-5 text-lg text-(--ink-900)">
        {reply}
      </p>
    );
  }
  return (
    <form onSubmit={submit} className="mt-6 grid max-w-xl gap-5">
      <TextField label="Email" name="email" type="email" autoComplete="email" required value={email} onChange={(event) => setTyped(event.target.value)} />
      <div>
        <label htmlFor="reason" className="mb-2 block font-semibold text-(--ink-900)">
          Why are you leaving? (optional)
        </label>
        <select id="reason" value={reason} onChange={(event) => setReason(event.target.value)} className="field">
          <option value="">Choose a reason</option>
          {REASONS.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>
      <label className="flex min-h-11 cursor-pointer items-start gap-3 text-(--ink-900)">
        <input type="checkbox" required checked={sure} onChange={(event) => setSure(event.target.checked)} className="mt-0.5 size-6 shrink-0 accent-(--brand-violet)" />
        I understand that my account and learning history will be deleted for good.
      </label>
      {error && (
        <p role="alert" className="font-semibold text-(--danger-text)">
          {error}
        </p>
      )}
      <button type="submit" disabled={sending} className="btn btn-outline justify-self-start max-sm:w-full">
        {sending ? 'Sending' : 'Send deletion request'}
      </button>
    </form>
  );
}

function DeleteDialog({ open, email, onClose, onDeleted }: { open: boolean; email: string; onClose: () => void; onDeleted: () => void }) {
  const [typed, setTyped] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const close = () => {
    if (deleting) return;
    setTyped('');
    setError('');
    onClose();
  };
  const remove = async (event: React.FormEvent) => {
    event.preventDefault();
    setDeleting(true);
    setError('');
    try {
      await userApi.deleteAccount();
      onDeleted();
    } catch (failure) {
      setError(errorMessage(failure, 'Your account was not deleted. Try again, or send a request from this page.'));
      setDeleting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={close}
      title="Delete your account?"
      description={<span className="wrap-anywhere">{email}. This cannot be undone.</span>}
      footer={
        <>
          <button type="button" className="btn btn-outline" onClick={close} disabled={deleting}>
            Keep my account
          </button>
          <button type="submit" form="delete-account" className="btn btn-danger" disabled={deleting || typed.trim().toLowerCase() !== 'delete'}>
            {deleting ? 'Deleting' : 'Delete for good'}
          </button>
        </>
      }
    >
      <form id="delete-account" onSubmit={remove}>
        <TextField label="Type DELETE to confirm" name="confirm" autoComplete="off" value={typed} onChange={(event) => setTyped(event.target.value)} error={error || undefined} />
      </form>
    </Dialog>
  );
}
