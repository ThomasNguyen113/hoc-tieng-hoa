/** A web page cannot wake itself up, so it reminds only while it is open; the calendar file covers the rest. */
export const reminderKind = 'open-page' as 'system' | 'open-page';
interface Reminder { hour: number; minute: number; title: string; body: string }

let timer: ReturnType<typeof setTimeout> | undefined;

/** Chrome on Android only accepts notifications from the service worker. */
async function show({ title, body }: Reminder): Promise<void> {
  const worker = await navigator.serviceWorker?.getRegistration().catch(() => undefined);
  if (worker) { await worker.showNotification(title, { body }); return; }
  try { new Notification(title, { body }); } catch { /* This browser cannot notify without the worker; the calendar file still can. */ }
}

function schedule(reminder: Reminder): void {
  const next = new Date();
  next.setHours(reminder.hour, reminder.minute, 0, 0);
  if (next.getTime() <= Date.now()) next.setDate(next.getDate() + 1);
  timer = setTimeout(() => {
    void show(reminder);
    schedule(reminder);
  }, next.getTime() - Date.now());
}

export async function setReminder(reminder: Reminder | null): Promise<boolean> {
  clearTimeout(timer);
  if (!reminder) return true;
  if (!('Notification' in window)) return false;
  const permission = Notification.permission === 'default' ? await Notification.requestPermission() : Notification.permission;
  if (permission !== 'granted') return false;
  schedule(reminder);
  return true;
}
