'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PanelLeftClose, PanelLeftOpen, Shield } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { paymentApi } from '@/lib/api';
import { displayName } from '@/lib/person';
import Wordmark from '@/components/ui/Wordmark';
import Avatar from '@/components/app/Avatar';
import { ADMIN_NAV, NAV, isAccountActive, isNavActive } from './nav';

const COLLAPSED_KEY = 'sabilearn_sidebar_collapsed';

const itemClass = (active: boolean, collapsed: boolean) =>
  `flex min-h-12 items-center gap-3 rounded font-medium transition-colors duration-100 ${collapsed ? 'justify-center' : 'px-3'} ${
    active ? 'bg-(--brand-violet) text-white' : 'text-(--ink-700) hover:bg-(--surface-sunken) hover:text-(--ink-900)'
  }`;

/** Desktop navigation. Phones use BottomBar. */
export default function Sidebar() {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const [collapsed, setCollapsed] = useState(false);
  const [plan, setPlan] = useState<'free' | 'paid' | null>(null);
  const isAdminRoute = pathname.startsWith('/dashboard/admin');

  useEffect(() => {
    queueMicrotask(() => {
      try {
        setCollapsed(localStorage.getItem(COLLAPSED_KEY) === '1');
      } catch {
        // Storage blocked: stay open.
      }
    });
    paymentApi
      .me()
      .then((res) => setPlan(res.data?.data?.subscription?.status === 'active' ? 'paid' : 'free'))
      .catch(() => {});
  }, []);

  const toggle = () => {
    const next = !collapsed;
    setCollapsed(next);
    try {
      localStorage.setItem(COLLAPSED_KEY, next ? '1' : '0');
    } catch {
      // Not remembered, which is fine.
    }
  };

  return (
    <aside className={`redesign hidden h-dvh shrink-0 flex-col border-r bg-(--surface-page) font-text lg:flex ${collapsed ? 'w-20' : 'w-64'}`}>
      <div className={`flex h-18 items-center ${collapsed ? 'justify-center' : 'justify-between pr-3 pl-6'}`}>
        {!collapsed && (
          <Link href="/dashboard" aria-label="SabiLearn home" className="text-2xl">
            <Wordmark />
          </Link>
        )}
        <button type="button" onClick={toggle} className="icon-btn" aria-label={collapsed ? 'Open the menu' : 'Shrink the menu'} aria-expanded={!collapsed}>
          {collapsed ? <PanelLeftOpen className="size-5" aria-hidden /> : <PanelLeftClose className="size-5" aria-hidden />}
        </button>
      </div>

      <nav aria-label="Main" className="min-h-0 flex-1 overflow-y-auto px-3 py-2">
        <ul className="grid gap-1">
          {NAV.map((item) => {
            const active = isNavActive(item, pathname);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  aria-label={collapsed ? item.label : undefined}
                  title={collapsed ? item.label : undefined}
                  className={itemClass(active, collapsed)}
                >
                  <item.icon className="size-5 shrink-0" aria-hidden />
                  {!collapsed && item.label}
                </Link>
              </li>
            );
          })}
          {user?.role === 'admin' && (
            <li className="mt-3 border-t pt-3">
              <Link
                href="/dashboard/admin"
                aria-label={collapsed ? 'Admin' : undefined}
                title={collapsed ? 'Admin' : undefined}
                className={itemClass(isAdminRoute && collapsed, collapsed)}
              >
                <Shield className="size-5 shrink-0" aria-hidden />
                {!collapsed && 'Admin'}
              </Link>
              {isAdminRoute && !collapsed && (
                <ul className="mt-1 grid gap-0.5 pl-8">
                  {ADMIN_NAV.map((item) => (
                    <li key={item.href}>
                      <Link href={item.href} aria-current={pathname === item.href ? 'page' : undefined} className={itemClass(pathname === item.href, false)}>
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          )}
        </ul>
      </nav>

      {plan === 'free' && !collapsed && (
        <p className="mx-6 border-t py-4 text-sm text-(--ink-700)">
          You are on the free plan.{' '}
          <Link href="/dashboard/subscribe" className="inline-block whitespace-nowrap font-semibold text-(--ink-900) underline underline-offset-4">
            See all-access
          </Link>
        </p>
      )}

      <Link
        href="/dashboard/profile"
        aria-current={isAccountActive(pathname) ? 'page' : undefined}
        className={`m-3 flex min-h-14 items-center gap-3 rounded ${collapsed ? 'justify-center' : 'px-3'} ${
          isAccountActive(pathname) ? 'bg-(--brand-violet) text-white' : 'text-(--ink-900) hover:bg-(--surface-sunken)'
        }`}
      >
        <Avatar person={user} size={36} />
        <span className={collapsed ? 'sr-only' : 'min-w-0'}>
          <span className="block truncate font-semibold">{displayName(user) || 'Your account'}</span>
          <span className="block text-sm">Account and settings</span>
        </span>
      </Link>
    </aside>
  );
}
