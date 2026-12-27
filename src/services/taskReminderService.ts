import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

const webTimers = new Map<string, ReturnType<typeof setTimeout>>();
const MAX_TIMEOUT_MS = 2_147_000_000;

async function scheduleWebReminder(
  taskId: string,
  title: string,
  dueAt: string,
  askPermission: boolean,
): Promise<string | null> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    throw new Error('Browser ini tidak mendukung notifikasi.');
  }

  const NotificationApi = window.Notification;
  if (NotificationApi.permission !== 'granted') {
    if (!askPermission || NotificationApi.permission === 'denied') return null;
    const permission = await NotificationApi.requestPermission();
    if (permission !== 'granted') return null;
  }

  const dueTime = new Date(dueAt).getTime();
  if (!Number.isFinite(dueTime) || dueTime <= Date.now()) return null;

  const identifier = `web-task-${taskId}`;
  await cancelTaskReminder(identifier);

  const notifyWhenDue = () => {
    const remaining = dueTime - Date.now();
    if (remaining > MAX_TIMEOUT_MS) {
      webTimers.set(identifier, setTimeout(notifyWhenDue, MAX_TIMEOUT_MS));
      return;
    }

    webTimers.delete(identifier);
    if (remaining > 0) {
      webTimers.set(identifier, setTimeout(() => {
        new NotificationApi('Pengingat tugas', {
          body: `Waktunya menyelesaikan: ${title}`,
          tag: identifier,
        });
      }, remaining));
    }
  };

  notifyWhenDue();
  return identifier;
}

export async function scheduleTaskReminder(
  taskId: string,
  title: string,
  dueAt: string,
): Promise<string | null> {
  if (Platform.OS === 'web') {
    return scheduleWebReminder(taskId, title, dueAt, true);
  }

  const dueDate = new Date(dueAt);
  if (!Number.isFinite(dueDate.getTime()) || dueDate.getTime() <= Date.now()) return null;

  let { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') {
    status = (await Notifications.requestPermissionsAsync()).status;
  }
  if (status !== 'granted') return null;

  if (Platform.OS === 'android') {
    try {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Pengingat Tugas',
        importance: AndroidImportance.HIGH,
      });
    } catch (error) {
      console.warn('Gagal membuat notification channel tugas:', error);
    }
  }

  return Notifications.scheduleNotificationAsync({
    content: {
      title: 'Pengingat tugas',
      body: `Waktunya menyelesaikan: ${title}`,
      sound: true,
      data: { taskId },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: dueDate,
    },
  });
}

export async function restoreTaskReminder(
  taskId: string,
  title: string,
  dueAt: string,
  reminderId?: string,
): Promise<string | null> {
  if (Platform.OS === 'web') {
    // Browser timers do not survive reloads; restore them while the app is open.
    return scheduleWebReminder(taskId, title, dueAt, false);
  }
  if (reminderId) return reminderId;

  // Restoration must not trigger a permission prompt during screen initialization.
  const { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') return null;
  return scheduleTaskReminder(taskId, title, dueAt);
}

export async function cancelTaskReminder(reminderId?: string | null): Promise<void> {
  if (!reminderId) return;

  if (Platform.OS === 'web') {
    const timer = webTimers.get(reminderId);
    if (timer) clearTimeout(timer);
    webTimers.delete(reminderId);
    return;
  }

  await Notifications.cancelScheduledNotificationAsync(reminderId);
}

const DAILY_ID = 'daily-focus';

export async function scheduleDailyFocusReminder(hour: number, minute: number): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  if (Platform.OS === 'android') {
    try {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Pengingat Tugas',
        importance: AndroidImportance.HIGH,
      });
    } catch (error) {
      console.warn('Gagal membuat notification channel harian:', error);
    }
  }

  let { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') {
    status = (await Notifications.requestPermissionsAsync()).status;
  }
  if (status !== 'granted') return false;

  await cancelDailyFocusReminder();
  await Notifications.scheduleNotificationAsync({
    identifier: DAILY_ID,
    content: {
      title: 'Waktunya fokus',
      body: 'Mulai sesi fokusmu.',
      data: { screen: 'demomd6' },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: 'default',
    },
  });
  return true;
}

export async function cancelDailyFocusReminder(): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.cancelScheduledNotificationAsync(DAILY_ID);
}
