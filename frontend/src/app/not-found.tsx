import type { Metadata } from 'next';
import Link from 'next/link';
import { LizardAsleep } from '@/components/landing/art/Lizard';
import PublicShell, { PublicTitle } from '@/components/ui/PublicShell';

export const metadata: Metadata = {
  title: 'Page not found',
  description: 'The page you were looking for could not be found.',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <PublicShell>
      <LizardAsleep className="w-64 max-w-full" />
      <div className="mt-8">
        <PublicTitle>Nothing on this page</PublicTitle>
      </div>
      <p className="mt-5 max-w-[50ch] text-lg">The link may be old or mistyped. These still work:</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/courses" className="btn btn-gold">
          Courses
        </Link>
        <Link href="/public-quizzes" className="btn btn-outline">
          Practice quizzes
        </Link>
        <Link href="/" className="btn btn-outline">
          Homepage
        </Link>
      </div>
    </PublicShell>
  );
}
