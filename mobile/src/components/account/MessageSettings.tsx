import React, { useState } from 'react';
import { Linking, Platform, StyleSheet, View } from 'react-native';
import { cancelLocalDailyReminder, registerForPushNotifications, requestNotificationPermission, scheduleLocalDailyReminder } from '@/lib/notifications';
import type { IUserSettings } from '@/lib/types';
import { DEFAULT_SETTINGS, useAuthStore } from '@/store/auth.store';
import Button from '@/components/app/Button';
import Row, { List, SwitchRow } from '@/components/app/Row';
import { Problem } from '@/components/app/States';
import { Body } from '@/components/app/Text';
import TimeSheet, { formatTime, type Time } from '@/components/app/TimeSheet';

type Switch = 'pushNotifications' | 'studyReminders' | 'streakAlerts' | 'emailNotifications' | 'weeklyProgress';

const PHONE = Platform.OS !== 'web';

/** What we send, each saved as soon as it is switched. The store puts a switch back when the server refuses. */
export default function MessageSettings() {
  const { user, updateSettings } = useAuthStore();
  const settings: IUserSettings = { ...DEFAULT_SETTINGS, ...user?.settings };
  const [picking, setPicking] = useState(false);
  const [problem, setProblem] = useState('');
  /** The phone itself refuses notifications, so ours cannot arrive whatever the switch says. */
  const [blocked, setBlocked] = useState(false);
  const time: Time = { hour: settings.reminderHour ?? 19, minute: settings.reminderMinute ?? 0 };

  const save = async (change: Partial<IUserSettings>) => {
    setProblem('');
    const result = await updateSettings(change);
    if (!result.success) setProblem(result.error || 'The setting was not saved. Please try again.');
    return result.success;
  };

  const change = async (key: Switch, on: boolean) => {
    if (!(await save({ [key]: on }))) return;
    if (key === 'emailNotifications' || key === 'weeklyProgress') return;
    if (!on) {
      if (key !== 'streakAlerts') void cancelLocalDailyReminder();
      if (key === 'pushNotifications') setBlocked(false);
      return;
    }
    const next = { ...settings, [key]: on };
    if (key !== 'streakAlerts' && !next.pushNotifications) return;
    const allowed = await requestNotificationPermission();
    setBlocked(PHONE && !allowed);
    if (!allowed) return;
    void registerForPushNotifications();
    if (key !== 'streakAlerts' && next.studyReminders) void scheduleLocalDailyReminder(time.hour, time.minute);
  };

  const pickTime = async (next: Time) => {
    const saved = await save({ reminderHour: next.hour, reminderMinute: next.minute });
    if (saved && settings.pushNotifications && settings.studyReminders) void scheduleLocalDailyReminder(next.hour, next.minute);
  };

  return (
    <View style={styles.wrap}>
      <Problem>{problem}</Problem>
      <List>
        <SwitchRow title="Phone notifications" detail={PHONE ? 'New courses, news and reminders on this phone.' : 'Sent to the SabiLearn app on your phone.'} value={settings.pushNotifications} onChange={(on) => void change('pushNotifications', on)} />
        {settings.pushNotifications ? (
          <SwitchRow title="Study reminders" detail="On a day you have not studied yet. At most one every five days." value={Boolean(settings.studyReminders)} onChange={(on) => void change('studyReminders', on)} />
        ) : null}
        {settings.pushNotifications && settings.studyReminders ? <Row title="Reminder time" value={formatTime(time)} onPress={() => setPicking(true)} /> : null}
        <SwitchRow title="Streak warnings" detail="When your streak is about to end." value={Boolean(settings.streakAlerts)} onChange={(on) => void change('streakAlerts', on)} />
        <SwitchRow title="Email" detail="Messages about your courses and streak." value={settings.emailNotifications} onChange={(on) => void change('emailNotifications', on)} />
        {settings.emailNotifications ? (
          <SwitchRow title="Weekly summary" detail="One email a week with what you finished." value={settings.weeklyProgress} onChange={(on) => void change('weeklyProgress', on)} />
        ) : null}
      </List>
      {blocked ? (
        <View accessibilityLiveRegion="polite" style={styles.blocked}>
          <Body>This phone does not let SabiLearn send notifications. Allow them in the phone settings first.</Body>
          <Button kind="outline" onPress={() => void Linking.openSettings()}>
            Open phone settings
          </Button>
        </View>
      ) : null}
      <TimeSheet open={picking} value={time} onPick={(next) => void pickTime(next)} onClose={() => setPicking(false)} />
    </View>
  );
}

const styles = StyleSheet.create({ wrap: { gap: 14 }, blocked: { gap: 10 } });
