import { BookOpen, Code2, House, ListChecks, Trophy, type LucideIcon } from 'lucide-react';

export interface NavItem {
  href: string;
  label: string;
  /** Shorter label for the phone bar. */
  short?: string;
  icon: LucideIcon;
  /** Other addresses that belong to this item. */
  also?: string[];
}

export const NAV: NavItem[] = [
  { href: '/dashboard', label: 'Home', icon: House },
  { href: '/dashboard/courses', label: 'Courses', icon: BookOpen, also: ['/dashboard/ai/course-architect', '/dashboard/generate-course'] },
  { href: '/dashboard/ai/quiz', label: 'Quizzes', icon: ListChecks },
  { href: '/dashboard/playground', label: 'Playground', short: 'Code', icon: Code2 },
  { href: '/dashboard/leaderboard', label: 'Leaderboard', icon: Trophy },
];

export const ADMIN_NAV = [
  { href: '/dashboard/admin', label: 'Overview' },
  { href: '/dashboard/admin/courses', label: 'Courses' },
  { href: '/dashboard/admin/blog', label: 'Blog' },
  { href: '/dashboard/admin/users', label: 'Users' },
  { href: '/dashboard/admin/course-requests', label: 'Course requests' },
  { href: '/dashboard/admin/activity', label: 'Activity' },
  { href: '/dashboard/admin/app-review', label: 'App review' },
];

/** Screens reached from the student's own name and photo. */
const ACCOUNT_PATHS = ['/dashboard/profile', '/dashboard/progress', '/dashboard/settings', '/dashboard/subscribe', '/dashboard/notifications'];

export function isNavActive(item: Pick<NavItem, 'href' | 'also'>, pathname: string): boolean {
  if (item.href === '/dashboard') return pathname === '/dashboard';
  return [item.href, ...(item.also ?? [])].some((href) => pathname === href || pathname.startsWith(`${href}/`));
}

export const isAccountActive = (pathname: string) => ACCOUNT_PATHS.some((href) => pathname.startsWith(href));
