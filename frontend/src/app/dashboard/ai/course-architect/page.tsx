import type { Metadata } from 'next';
import Page from '@/components/app/Page';
import StudyStudio from '@/components/study/StudyStudio';

export const metadata: Metadata = { title: 'Make a course' };

export default function MakeCoursePage() {
  return (
    <Page narrow title="Make a course from your notes" intro="Lessons to read, with a quiz in each one." back={{ href: '/dashboard/courses', label: 'Courses' }}>
      <StudyStudio kind="course" />
    </Page>
  );
}
