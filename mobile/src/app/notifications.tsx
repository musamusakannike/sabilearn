import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { color, font } from '@/theme';
import { notificationApi } from '@/lib/api';
import { isWebUrl, mapActionUrlToMobileRoute, openWebUrl, setBadgeCount } from '@/lib/notifications';
import { errorMessage } from '@/lib/person';
import { timeAgo } from '@/lib/time';
import type { Notification } from '@/lib/types';
import { useLoad } from '@/lib/useLoad';
import Screen from '@/components/app/Screen';
import { EmptyState, ErrorState, LoadingRows, Problem } from '@/components/app/States';
import Tabs from '@/components/app/Tabs';
import { Body, Small, Strong, TextLink } from '@/components/app/Text';

export default function NotificationsScreen() {
  const { data: items, failure, reload, refresh, refreshing, setData } = useLoad(useCallback(async () => (await notificationApi.list()).data.data as Notification[], []));
  const [show, setShow] = useState<'all' | 'unread'>('all');
  const [problem, setProblem] = useState('');
  const unread = items?.filter((item) => !item.isRead).length ?? 0;
  const shown = show === 'unread' ? items?.filter((item) => !item.isRead) : items;

  useEffect(() => {
    if (items) void setBadgeCount(unread);
  }, [items, unread]);

  const attempt = async (work: Promise<unknown>, update: (list: Notification[]) => Notification[], failed: string) => {
    setProblem('');
    try {
      await work;
      setData((list) => list && update(list));
    } catch (reason) {
      setProblem(errorMessage(reason, failed));
    }
  };

  const markRead = (item: Notification) =>
    attempt(notificationApi.markRead(item._id), (list) => list.map((other) => (other._id === item._id ? { ...other, isRead: true } : other)), 'It was not marked as read. Please try again.');

  const open = (item: Notification) => {
    if (!item.isRead) void markRead(item);
    if (!item.actionUrl) return;
    if (isWebUrl(item.actionUrl)) void openWebUrl(item.actionUrl);
    else router.push(mapActionUrlToMobileRoute(item.actionUrl) as Href);
  };

  return (
    <Screen back="/" title="Notifications" onRefresh={refresh} refreshing={refreshing}>
      {items ? (
        <>
          <Tabs
            label="Show notifications"
            value={show}
            onChange={setShow}
            items={[
              { value: 'all', label: 'All', count: items.length },
              { value: 'unread', label: 'Unread', count: unread },
            ]}
          />
          {unread ? (
            <TextLink
              accessibilityRole="button"
              style={styles.all}
              onPress={() => void attempt(notificationApi.markAllRead(), (list) => list.map((item) => ({ ...item, isRead: true })), 'They were not marked as read. Please try again.')}
            >
              Mark all as read
            </TextLink>
          ) : null}
          <Problem style={styles.problem}>{problem}</Problem>
          {shown?.length ? (
            shown.map((item) => (
              <View key={item._id} style={styles.item}>
                <Strong style={item.isRead && styles.read}>{item.title}</Strong>
                <Body>{item.message}</Body>
                <Small>
                  {!item.isRead ? <Small style={styles.new}>New, </Small> : null}
                  {timeAgo(item.createdAt)}
                </Small>
                <View style={styles.links}>
                  {item.actionUrl ? (
                    <TextLink accessibilityLabel={`Open: ${item.title}`} style={styles.link} onPress={() => open(item)}>
                      Open
                    </TextLink>
                  ) : null}
                  {!item.isRead ? (
                    <TextLink accessibilityRole="button" accessibilityLabel={`Mark as read: ${item.title}`} style={styles.link} onPress={() => void markRead(item)}>
                      Mark as read
                    </TextLink>
                  ) : null}
                </View>
              </View>
            ))
          ) : (
            <View style={styles.empty}>
              <EmptyState title={show === 'unread' ? 'All read' : 'Nothing yet'}>
                {show === 'unread' ? 'You have no unread notifications.' : 'New courses and news about your lessons will show up here.'}
              </EmptyState>
            </View>
          )}
        </>
      ) : failure !== null ? (
        <ErrorState title="Your notifications did not load" onRetry={reload} />
      ) : (
        <LoadingRows label="Loading notifications" />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  all: { alignSelf: 'flex-start', paddingVertical: 12 },
  problem: { marginTop: 12 },
  item: { gap: 3, paddingTop: 16, paddingBottom: 6, borderBottomWidth: 1, borderBottomColor: color.line },
  read: { fontFamily: font.medium },
  new: { fontFamily: font.semibold, color: color.violetDark },
  links: { flexDirection: 'row', flexWrap: 'wrap', gap: 22 },
  link: { paddingVertical: 12 },
  empty: { marginTop: 12 },
});
