import Link from 'next/link';
import Page from '@/components/app/Page';
import { LizardAsleep } from '@/components/landing/art/Lizard';

export default function DashboardNotFound() {
  return (
    <Page narrow title="There is no page here" intro="The link may be old, or the course may have been removed.">
      <div className="flex flex-wrap items-center gap-6">
        <Link href="/dashboard" className="btn btn-gold">
          Go to Home
        </Link>
        <Link href="/dashboard/courses" className="text-link text-(--ink-900)">
          See the courses
        </Link>
      </div>
      <LizardAsleep className="mt-12 w-full max-w-md" />
    </Page>
  );
}
