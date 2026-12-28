import type { Settings } from './state';

const pad = (value: number) => String(value).padStart(2, '0');

/** A daily study appointment for any calendar app (iCalendar, local time). */
export function studyCalendar(settings: Settings, today: Date, title: string): string {
  const { hour, minute } = settings.reminder;
  const day = `${today.getFullYear()}${pad(today.getMonth() + 1)}${pad(today.getDate())}`;
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Learning OS//Study plan//EN', 'BEGIN:VEVENT',
    'UID:daily-study@learning-os', `DTSTAMP:${day}T000000Z`, `DTSTART:${day}T${pad(hour)}${pad(minute)}00`,
    `DURATION:PT${settings.dailyMinutes}M`, 'RRULE:FREQ=DAILY', `SUMMARY:${title.replace(/[,;\\]/g, '\\$&')}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${title.replace(/[,;\\]/g, '\\$&')}`, 'TRIGGER:PT0M', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
}
