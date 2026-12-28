import * as Notifications from 'expo-notifications';

export const reminderKind = 'system' as 'system' | 'open-page';
interface Reminder { hour: number; minute: number; title: string; body: string }

/** Daily reminder from the phone itself. Returns false when notifications are not allowed. */
export async function setReminder(reminder: Reminder | null): Promise<boolean> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!reminder) return true;
  const { granted } = await Notifications.requestPermissionsAsync();
  if (!granted) return false;
  await Notifications.scheduleNotificationAsync({
    content: { title: reminder.title, body: reminder.body },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: reminder.hour, minute: reminder.minute },
  });
  return true;
}
