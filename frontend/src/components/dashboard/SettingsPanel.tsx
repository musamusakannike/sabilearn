'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/auth.store';
import Switch from '@/components/app/Switch';

const OPTIONS = [
  { key: 'emailNotifications', label: 'Email', hint: 'Messages about your courses and streak.', fallback: true },
  { key: 'weeklyProgress', label: 'Weekly summary', hint: 'One email a week with what you finished. Email must be on too.', fallback: true },
  { key: 'pushNotifications', label: 'Phone notifications', hint: 'Sent to the SabiLearn mobile app.', fallback: false },
] as const;

type Key = (typeof OPTIONS)[number]['key'];

export default function SettingsPanel() {
  const { user, updateSettings } = useAuthStore();
  // Shown at once, and put back if the server refuses.
  const [changed, setChanged] = useState<Partial<Record<Key, boolean>>>({});

  const change = async (key: Key, next: boolean) => {
    setChanged((previous) => ({ ...previous, [key]: next }));
    const result = await updateSettings({ [key]: next });
    if (result.success) return;
    setChanged((previous) => ({ ...previous, [key]: !next }));
    toast.error(result.error || 'The setting was not saved. Please try again.');
  };

  return (
    <section id="settings" aria-labelledby="settings-title" className="mt-14 scroll-mt-6">
      <h2 id="settings-title" className="font-headline text-2xl font-bold tracking-tight text-(--ink-900) sm:text-3xl">
        What we send you
      </h2>
      <div className="mt-3 border-t">
        {OPTIONS.map(({ key, label, hint, fallback }) => (
          <Switch key={key} label={label} hint={hint} checked={changed[key] ?? user?.settings?.[key] ?? fallback} onChange={(next) => change(key, next)} />
        ))}
      </div>
    </section>
  );
}
