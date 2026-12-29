import type { Metadata } from 'next';
import PublicShell, { PublicTitle } from '@/components/ui/PublicShell';
import { SITE_URL } from '@/lib/blog-server';
import RequestCourseForm from './RequestCourseForm';

export const metadata: Metadata = {
  title: 'Request a course',
  description: 'Tell SabiLearn which course you want next, for school or for work. No account needed.',
  alternates: { canonical: `${SITE_URL}/request-course` },
};

export default function RequestCoursePage() {
  return (
    <PublicShell active="Request a course">
      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-2">
        <div>
          <PublicTitle>What do you want to learn?</PublicTitle>
          <p className="mt-5 max-w-[46ch] text-lg">
            Tell us the course and we will try to make it within two weeks. That is a goal, not a promise. You do not need an account.
          </p>
        </div>
        <RequestCourseForm />
      </div>
    </PublicShell>
  );
}
