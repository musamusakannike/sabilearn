'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { useLessonViewStore } from '@/store/lesson-view.store';
import AuthGuard from '@/components/auth/AuthGuard';
import Sidebar from '@/components/dashboard/Sidebar';
import Header from '@/components/dashboard/Header';
import BottomBar from '@/components/dashboard/BottomBar';
import NotificationDrawer from '@/components/dashboard/NotificationDrawer';
import { ADMIN_NAV } from '@/components/dashboard/nav';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { token, fetchMe } = useAuthStore();
  const pathname = usePathname();
  const { isFullscreen, syncFromStorage } = useLessonViewStore();

  useEffect(() => {
    if (token) fetchMe();
  }, [token, fetchMe]);

  useEffect(() => {
    syncFromStorage();
  }, [syncFromStorage]);

  const isLesson = /\/courses\/[^/]+\/topics\/[^/]+\/learn/.test(pathname);
  const isAdmin = pathname.startsWith('/dashboard/admin');
  const isEditor = /^\/dashboard\/playground\/[^/]+/.test(pathname);
  // One task fills the screen: a chapter test or a quiz always, a lesson when the student wants it to.
  const isTest = /\/chapters\/[^/]+\/assessment/.test(pathname) || /^\/dashboard\/ai\/quiz\/[^/]+/.test(pathname);
  const hideFrame = isTest || (isLesson && isFullscreen);
  const edgeToEdge = isLesson || isEditor || isTest;

  return (
    <AuthGuard>
      <div className="flex h-dvh w-full overflow-hidden bg-(--surface-page) antialiased">
        {!hideFrame && <Sidebar />}
        <NotificationDrawer />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          {!hideFrame && <Header />}
          {/* Admin keeps its old look until its own redesign, so it stays outside .redesign. */}
          <main className={`min-h-0 flex-1 overflow-x-hidden overflow-y-auto ${isAdmin ? 'py-6 font-sans max-lg:pt-0' : 'redesign font-text'} ${edgeToEdge ? '' : 'px-4 sm:px-6 lg:px-10'}`}>
            {isAdmin && <AdminTabs pathname={pathname} />}
            {children}
          </main>
          {!edgeToEdge && <BottomBar />}
        </div>
      </div>
    </AuthGuard>
  );
}

/** The sidebar is desktop only, so admins on a phone get their pages here. */
function AdminTabs({ pathname }: { pathname: string }) {
  return (
    <nav aria-label="Admin" className="no-scrollbar -mx-4 mb-6 flex gap-5 overflow-x-auto border-b px-4 sm:-mx-6 sm:px-6 lg:hidden">
      {ADMIN_NAV.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={pathname === item.href ? 'page' : undefined}
          className={`flex min-h-12 shrink-0 items-center font-semibold ${pathname === item.href ? 'text-(--ink-900) underline underline-offset-8' : 'text-(--ink-700)'}`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
