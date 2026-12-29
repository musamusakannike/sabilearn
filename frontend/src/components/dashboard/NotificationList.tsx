'use client';

import React from 'react';
import Link from 'next/link';
import { Trash2 } from 'lucide-react';
import { useNotificationStore } from '@/store/notification.store';
import { timeAgo } from '@/lib/time';
import Tabs from '@/components/app/Tabs';
import { EmptyState, LoadingRows } from '@/components/app/States';

/** Shared by the drawer and the notifications page. */
export default function NotificationList({ onNavigate, art }: { onNavigate?: () => void; art?: boolean }) {
  const { notifications, unreadCount, isLoading, filter, setFilter, markAsRead, markAllAsRead, removeNotification } = useNotificationStore();
  const shown = filter === 'unread' ? notifications.filter((item) => !item.isRead) : notifications;

  return (
    <>
      <Tabs
        label="Show notifications"
        value={filter}
        onChange={setFilter}
        items={[
          { value: 'all', label: 'All', count: notifications.length },
          { value: 'unread', label: 'Unread', count: unreadCount },
        ]}
      />
      {unreadCount > 0 && (
        <button type="button" onClick={() => markAllAsRead()} className="text-link mt-2 min-h-11 text-(--ink-900)">
          Mark all as read
        </button>
      )}
      {isLoading && !notifications.length ? (
        <LoadingRows label="Loading notifications" />
      ) : !shown.length ? (
        <EmptyState art={art} title={filter === 'unread' ? 'All read' : 'Nothing yet'}>
          {filter === 'unread' ? 'You have no unread notifications.' : 'New courses and news about your lessons will show up here.'}
        </EmptyState>
      ) : (
        <ul>
          {shown.map((item) => {
            const open = () => {
              if (!item.isRead) markAsRead(item._id);
              onNavigate?.();
            };
            // On its own page the list sits under the h1. In the drawer it sits under an h2.
            const Title = art ? 'h2' : 'h3';
            const external = item.actionUrl?.startsWith('http');
            const linkClass = 'text-link inline-flex min-h-11 items-center text-(--ink-900)';
            return (
              <li key={item._id} className="flex gap-3 border-b py-4">
                <div className="min-w-0 flex-1">
                  <Title className={`text-(--ink-900) ${item.isRead ? 'font-medium' : 'font-bold'}`} style={{ fontFamily: 'inherit', letterSpacing: 0 }}>
                    {item.title}
                  </Title>
                  <p className="mt-1 break-words">{item.message}</p>
                  <p className="mt-1 text-sm">
                    {!item.isRead && <span className="font-semibold text-(--brand-violet-600)">New, </span>}
                    {timeAgo(item.createdAt)}
                  </p>
                  <div className="flex flex-wrap gap-x-5">
                    {item.actionUrl &&
                      (external ? (
                        <a href={item.actionUrl} target="_blank" rel="noopener noreferrer" onClick={open} className={linkClass}>
                          Open
                        </a>
                      ) : (
                        <Link href={item.actionUrl} onClick={open} className={linkClass}>
                          Open
                        </Link>
                      ))}
                    {!item.isRead && (
                      <button type="button" onClick={() => markAsRead(item._id)} className="min-h-11 font-medium hover:underline">
                        Mark as read
                      </button>
                    )}
                  </div>
                </div>
                <button type="button" onClick={() => removeNotification(item._id)} className="icon-btn" aria-label={`Delete: ${item.title}`}>
                  <Trash2 className="size-5" aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
