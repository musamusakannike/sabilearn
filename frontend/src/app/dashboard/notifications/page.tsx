import type { Metadata } from 'next';
import Page from '@/components/app/Page';
import NotificationList from '@/components/dashboard/NotificationList';

export const metadata: Metadata = { title: 'Notifications' };

export default function NotificationsPage() {
  return (
    <Page narrow title="Notifications">
      <NotificationList art />
    </Page>
  );
}
