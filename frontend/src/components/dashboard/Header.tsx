'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bell, Flame, Search } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { useNotificationStore } from '@/store/notification.store';
import { progressApi } from '@/lib/api';
import { PROGRESS_UPDATED_EVENT } from '@/lib/progress-events';
import Wordmark from '@/components/ui/Wordmark';
import SearchBox from './SearchBox';

export default function Header() {
  const user = useAuthStore((state) => state.user);
  const { unreadCount, openDrawer, fetchNotifications } = useNotificationStore();
  const [fresh, setFresh] = useState<{ streak: number; xp: number } | null>(null);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  useEffect(() => {
    let active = true;
    const refresh = () =>
      progressApi
        .dashboard()
        .then(({ data }) => {
          if (active && data?.success) setFresh({ streak: data.data?.streak ?? 0, xp: data.data?.totalXp ?? 0 });
        })
        .catch(() => {});
    void refresh();
    window.addEventListener(PROGRESS_UPDATED_EVENT, refresh);
    return () => {
      active = false;
      window.removeEventListener(PROGRESS_UPDATED_EVENT, refresh);
    };
  }, []);

  const streak = fresh?.streak ?? user?.currentStreak;
  const xp = fresh?.xp ?? user?.totalXp;

  return (
    <header className="redesign relative z-30 shrink-0 border-b bg-(--surface-page) font-text">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:h-18 lg:px-10">
        <div className="hidden flex-1 md:block">
          <SearchBox />
        </div>
        {searching ? (
          <div className="flex flex-1 items-center gap-2 md:hidden">
            <SearchBox autoFocus onDone={() => setSearching(false)} />
            <button type="button" onClick={() => setSearching(false)} className="min-h-11 px-2 font-semibold text-(--ink-900)">
              Cancel
            </button>
          </div>
        ) : (
          <Link href="/dashboard" aria-label="SabiLearn home" className="mr-auto flex min-h-11 items-center text-xl md:hidden">
            <Wordmark />
          </Link>
        )}

        <div className={`items-center gap-1 sm:gap-3 ${searching ? 'hidden md:flex' : 'flex'}`}>
          <button type="button" onClick={() => setSearching(true)} className="icon-btn md:hidden" aria-label="Search">
            <Search className="size-5" aria-hidden />
          </button>
          <Link href="/dashboard/progress" className="flex min-h-11 items-center gap-4 rounded px-2 text-(--ink-900) hover:bg-(--surface-sunken)">
            {streak !== undefined && (
              <span className="flex items-center gap-1.5 font-semibold">
                <Flame className={`size-5 ${streak > 0 ? 'fill-(--brand-gold)' : ''}`} aria-hidden />
                {streak}
                <span className="sr-only sm:not-sr-only sm:font-normal"> {streak === 1 ? 'day' : 'days'}</span>
              </span>
            )}
            {xp !== undefined && (
              <span className="hidden font-semibold sm:inline">
                {xp.toLocaleString('en-NG')} <span className="font-normal">XP</span>
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={openDrawer}
            className="icon-btn relative"
            aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
          >
            <Bell className="size-5" aria-hidden />
            {unreadCount > 0 && (
              <span aria-hidden="true" className="absolute top-1 right-1 grid h-5 min-w-5 place-items-center rounded-full bg-(--brand-violet) px-1 text-xs font-bold text-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
