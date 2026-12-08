import * as Notifications from 'expo-notifications';
import { AndroidImportance, IosAuthorizationStatus } from 'expo-notifications';
import { Platform } from 'react-native';

const CHANNEL_ID = 'reminders';
const REMINDER_ID = 'daily-review-reminder';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

async function ensureAndroidChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Study reminders',
    importance: AndroidImportance.DEFAULT,
  });
}

export type PermissionResult = 'granted' | 'denied' | 'blocked';

/** Ask for notification permission (soft-prompt first from the UI!). */
export async function requestNotificationPermission(): Promise<PermissionResult> {
  await ensureAndroidChannel();
  const existing = await Notifications.getPermissionsAsync();
  if (
    existing.status === 'granted' ||
    existing.ios?.status === IosAuthorizationStatus.PROVISIONAL
  ) {
    return 'granted';
  }
  if (!existing.canAskAgain) return 'blocked';
  const requested = await Notifications.requestPermissionsAsync();
  if (requested.status === 'granted') return 'granted';
  return requested.canAskAgain ? 'denied' : 'blocked';
}

export async function scheduleDailyReminder(hour: number, minute: number): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(REMINDER_ID).catch(() => {});
  await Notifications.scheduleNotificationAsync({
    identifier: REMINDER_ID,
    content: {
      title: 'Time to review',
      body: 'A few minutes keeps it all. 花仮名',
      sound: false,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
}

export async function cancelDailyReminder(): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(REMINDER_ID);
}
