'use client';

import React from 'react';
import { useNotificationStore } from '@/store/notification.store';
import Dialog from '@/components/app/Dialog';
import NotificationList from './NotificationList';

export default function NotificationDrawer() {
  const { isOpen, closeDrawer } = useNotificationStore();
  return (
    <div className="redesign contents font-text">
      <Dialog open={isOpen} onClose={closeDrawer} title="Notifications" variant="side">
        <NotificationList onNavigate={closeDrawer} />
      </Dialog>
    </div>
  );
}
