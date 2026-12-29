'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { UserRound } from 'lucide-react';
import { NAV, isAccountActive, isNavActive } from './nav';

/** Phone and tablet navigation. The leaderboard is one tap away from Home and You. */
export default function BottomBar() {
  const pathname = usePathname();
  const items = [
    ...NAV.filter((item) => item.href !== '/dashboard/leaderboard').map((item) => ({ ...item, active: isNavActive(item, pathname) })),
    { href: '/dashboard/profile', label: 'You', short: undefined, icon: UserRound, active: isAccountActive(pathname) || pathname.startsWith('/dashboard/leaderboard') },
  ];
  return (
    <nav aria-label="Main" className="redesign shrink-0 border-t bg-(--surface-page) pb-[env(safe-area-inset-bottom)] font-text lg:hidden">
      <ul className="mx-auto grid max-w-xl grid-cols-5">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={item.active ? 'page' : undefined}
              className={`flex min-h-16 flex-col items-center justify-center gap-1 text-sm ${item.active ? 'font-semibold text-(--ink-900)' : 'text-(--ink-700)'}`}
            >
              <span className={`grid h-7 w-12 place-items-center rounded ${item.active ? 'bg-(--brand-violet) text-white' : ''}`}>
                <item.icon className="size-5" aria-hidden />
              </span>
              {item.short ?? item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
