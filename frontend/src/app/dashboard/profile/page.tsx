'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { userApi } from '@/lib/api';
import { displayName, errorMessage } from '@/lib/person';
import { User } from '@/lib/types';
import { useAuthStore } from '@/store/auth.store';
import Avatar from '@/components/app/Avatar';
import Page from '@/components/app/Page';
import { Skeleton } from '@/components/app/States';
import SettingsPanel from '@/components/dashboard/SettingsPanel';
import SegmentedChoice from '@/components/form/SegmentedChoice';
import TextField from '@/components/form/TextField';

type Level = User['level'];

const LEVELS: Array<{ value: Level; label: string }> = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

const LINKS = [
  { href: '/dashboard/progress', label: 'Your progress' },
  { href: '/dashboard/leaderboard', label: 'Leaderboard' },
  { href: '/dashboard/subscribe', label: 'Plan and payment' },
  { href: '/dashboard/notifications', label: 'Notifications' },
];

export default function ProfilePage() {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (user && window.location.hash === '#settings') document.getElementById('settings')?.scrollIntoView();
    // Only when the account first appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Boolean(user)]);

  if (!user) {
    return (
      <Page narrow title="Your account">
        <Skeleton className="h-64" />
      </Page>
    );
  }

  return (
    <Page narrow title="Your account">
      <Photo user={user} />
      <ul className="mt-8 grid border-t sm:grid-cols-2 sm:gap-x-10">
        {LINKS.map((link) => (
          <li key={link.href} className="border-b">
            <Link href={link.href} className="flex min-h-13 items-center font-semibold text-(--ink-900) underline-offset-4 hover:underline">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
      <Details key={user._id || user.id} user={user} />
      <SettingsPanel />
      <section aria-labelledby="leave-title" className="mt-14">
        <h2 id="leave-title" className="font-headline text-2xl font-bold tracking-tight text-(--ink-900) sm:text-3xl">
          Log out or leave
        </h2>
        <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-3">
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              logout();
              router.push('/auth/login');
            }}
          >
            Log out
          </button>
          <Link href="/delete-account" className="inline-flex min-h-11 items-center font-semibold text-(--danger-text) underline underline-offset-4">
            Delete my account
          </Link>
        </div>
      </section>
    </Page>
  );
}

function Photo({ user }: { user: User }) {
  const fetchMe = useAuthStore((state) => state.fetchMe);
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const upload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append('avatar', file);
      await userApi.uploadAvatar(form);
      await fetchMe();
      toast.success('Photo changed');
    } catch (error) {
      toast.error(errorMessage(error, 'The photo was not uploaded. Please try again.'));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex items-center gap-5">
      <Avatar person={user} size={88} />
      <div className="min-w-0">
        <p className="font-headline text-2xl leading-tight font-bold wrap-anywhere text-(--ink-900)">{displayName(user)}</p>
        <p className="wrap-anywhere">{user.email}</p>
        <input ref={input} type="file" accept="image/*" onChange={upload} hidden />
        <button type="button" onClick={() => input.current?.click()} disabled={uploading} className="text-link mt-1 min-h-11">
          {uploading ? 'Uploading' : 'Change photo'}
        </button>
      </div>
    </div>
  );
}

function Details({ user }: { user: User }) {
  const updateProfile = useAuthStore((state) => state.updateProfile);
  const initial = {
    firstName: user.firstName || '',
    lastName: user.lastName || '',
    email: user.email || '',
    phone: user.phone || '',
    bio: user.bio || '',
    level: (user.level || 'beginner') as Level,
  };
  const [saved, setSaved] = useState(initial);
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const changed = (Object.keys(form) as Array<keyof typeof form>).some((key) => form[key] !== saved[key]);
  const text = (name: Exclude<keyof typeof form, 'level' | 'bio'>) => ({
    name,
    value: form[name],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [name]: event.target.value }),
  });

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    const result = await updateProfile(form);
    setSaving(false);
    if (!result.success) {
      setError(result.error || 'Your changes were not saved. Please try again.');
      return;
    }
    setSaved(form);
    toast.success('Changes saved');
  };

  return (
    <section aria-labelledby="details-title" className="mt-14">
      <h2 id="details-title" className="font-headline text-2xl font-bold tracking-tight text-(--ink-900) sm:text-3xl">
        Your details
      </h2>
      <form onSubmit={save} className="mt-5 grid gap-5 sm:grid-cols-2">
        <TextField label="First name" autoComplete="given-name" required {...text('firstName')} />
        <TextField label="Last name" autoComplete="family-name" {...text('lastName')} />
        <TextField label="Email" type="email" autoComplete="email" required {...text('email')} />
        <TextField label="Phone (optional)" type="tel" autoComplete="tel" {...text('phone')} />
        <div className="sm:col-span-2">
          <SegmentedChoice label="Your level" name="level" choices={LEVELS} value={form.level} onChange={(level) => setForm({ ...form, level })} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="bio" className="mb-2 block font-semibold text-(--ink-900)">
            About you (optional)
          </label>
          <textarea id="bio" rows={3} value={form.bio} onChange={(event) => setForm({ ...form, bio: event.target.value })} className="field" />
        </div>
        <div className="sm:col-span-2">
          {error && (
            <p role="alert" className="mb-4 font-semibold text-(--danger-text)">
              {error}
            </p>
          )}
          <button type="submit" disabled={!changed || saving} className="btn btn-gold max-sm:w-full">
            {saving ? 'Saving' : 'Save changes'}
          </button>
        </div>
      </form>
    </section>
  );
}
