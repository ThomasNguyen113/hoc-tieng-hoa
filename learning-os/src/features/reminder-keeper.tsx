import { useEffect } from 'react';
import { reminderKind, setReminder } from '../services/reminder';
import { useApp } from '../ui/store';

/** A web page loses its timer when it closes, so the reminder is set again at every start. */
export function ReminderKeeper() {
  const { state, t } = useApp();
  const { enabled, hour, minute } = state.settings.reminder;
  useEffect(() => {
    if (reminderKind !== 'open-page' || !enabled) return;
    void setReminder({ hour, minute, title: t('Đến giờ học rồi', 'Time to study'), body: t('Bài hôm nay đang chờ bạn.', 'Today’s lesson is waiting.') });
  }, [enabled, hour, minute, t]);
  return null;
}
