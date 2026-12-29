'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import TrackSwitcher from '@/components/navigation/TrackSwitcher';
import Wordmark from '@/components/ui/Wordmark';

export interface NavLink {
  label: string;
  href: string;
}

export const DEFAULT_NAV_LINKS: NavLink[] = [
  { label: 'Quizzes', href: '/public-quizzes' },
  { label: 'Courses', href: '/courses' },
  { label: 'Pricing', href: '/#pricing' },
  { label: 'Blog', href: '/blog' },
  { label: 'FAQ', href: '/#faq' },
];

export default function Navbar({
  links = DEFAULT_NAV_LINKS,
  active,
}: {
  links?: NavLink[];
  active?: string;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const isHome = pathname === '/';

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMobileMenuOpen(false);
      toggleRef.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

  const sourceLinks = links && links.length > 0 ? links : DEFAULT_NAV_LINKS;

  // On the homepage ('/'), relative hash anchors ('#features') scroll natively in the page.
  // On other pages ('/courses', '/blog', etc.), hash links must point back to home ('/#features').
  const resolvedLinks = sourceLinks.map((l) => {
    if (pathname === '/' && l.href.startsWith('/#')) {
      return { ...l, href: l.href.slice(1) };
    }
    if (pathname && pathname !== '/' && l.href.startsWith('#')) {
      return { ...l, href: `/${l.href}` };
    }
    return l;
  });

  const isLinkActive = (l: NavLink) => {
    if (active) {
      return l.label.toLowerCase() === active.toLowerCase();
    }
    if (pathname) {
      if (l.href === pathname) return true;
      if (
        l.href !== '/' &&
        !l.href.startsWith('#') &&
        !l.href.startsWith('/#') &&
        pathname.startsWith(l.href)
      ) {
        return true;
      }
    }
    return false;
  };

  // Auth links are not prefetched: they would pull Firebase into every page.
  return (
    <header className="redesign relative z-40 w-full bg-(--surface-page)">
      <div className="mx-auto flex min-h-20 max-w-[1360px] items-center gap-3 px-5 sm:gap-6 sm:px-8">
        <Link href="/" aria-label="SabiLearn home" className="inline-flex min-h-11 items-center text-2xl">
          <Wordmark />
        </Link>

        <nav aria-label="Main" className="hidden flex-1 items-center gap-1 pl-4 lg:flex">
          {resolvedLinks.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              aria-current={isLinkActive(l) ? 'page' : undefined}
              className={`inline-flex min-h-11 items-center px-3 font-medium decoration-2 underline-offset-[6px] hover:underline ${
                isLinkActive(l) ? 'text-(--ink-900) underline' : 'text-(--ink-700)'
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        {!isHome && (
          <div className="hidden lg:block">
            <TrackSwitcher size="sm" />
          </div>
        )}

        <div className="ml-auto flex items-center gap-1 sm:gap-4">
          <Link prefetch={false} href="/auth/login" className="hidden min-h-11 items-center px-2 font-semibold text-(--ink-900) hover:underline sm:inline-flex">
            Log in
          </Link>
          <Link prefetch={false} href="/auth/register" className="btn btn-ink btn-compact">
            Sign up free
          </Link>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="-mr-2.5 grid size-11 shrink-0 place-items-center text-(--ink-900) lg:hidden"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
          >
            {mobileMenuOpen ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-menu"
          aria-label="Main"
          className="absolute inset-x-0 top-full border-y-2 bg-(--surface-page) px-5 pt-2 pb-6 [--rule:var(--ink-900)] sm:px-8 lg:hidden"
        >
          <ul>
            {[...resolvedLinks, { label: 'Log in', href: '/auth/login' }].map((l) => (
              <li key={l.label} className="border-b [--rule:var(--line)]">
                <Link
                  href={l.href}
                  prefetch={l.href.startsWith('/auth') ? false : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={isLinkActive(l) ? 'page' : undefined}
                  className="flex min-h-14 items-center font-headline text-2xl font-bold tracking-tight text-(--ink-900)"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          {!isHome && (
            <div className="mt-5">
              <TrackSwitcher size="sm" />
            </div>
          )}
        </nav>
      )}
    </header>
  );
}
