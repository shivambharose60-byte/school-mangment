import { useEffect, useState } from 'react';

export const SCHOOL_TIMEZONE = 'Asia/Kolkata';

export interface ISTSnapshot {
  greeting: 'Good morning' | 'Good afternoon' | 'Good evening' | 'Good night';
  fullDateLabel: string;
  timeLabel: string;
  shortDateLabel: string;
  monthYearLabel: string;
  monthName: string;
  shortWeekday: 'Sun' | 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';
  isoDate: string;
  year: number;
  monthIndex: number; // 0-11
  day: number;
  hour: number;
  minute: number;
  termLabel: string;
}

export function getGreetingForHour(
  hour: number
): 'Good morning' | 'Good afternoon' | 'Good evening' | 'Good night' {
  if (hour >= 5 && hour <= 11) return 'Good morning';
  if (hour >= 12 && hour <= 16) return 'Good afternoon';
  if (hour >= 17 && hour <= 20) return 'Good evening';
  return 'Good night';
}

function getAcademicTermLabel(monthIndex: number): string {
  // Indian school academic year typically starts in April
  // Apr–Sep: Term 1, Oct–Mar: Term 2
  return monthIndex >= 3 && monthIndex <= 8 ? 'Academic Term 1' : 'Academic Term 2';
}

export function getISTSnapshot(now: Date = new Date()): ISTSnapshot {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: SCHOOL_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    weekday: 'short',
  }).formatToParts(now);

  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = p.value;
  }

  const year = Number(map.year || now.getFullYear());
  const monthNum = Number(map.month || now.getMonth() + 1);
  const monthIndex = Math.max(0, Math.min(11, monthNum - 1));
  const day = Number(map.day || now.getDate());
  // Intl can return '24' for midnight with hour12:false in some locales
  const rawHour = Number(map.hour ?? 0);
  const hour = rawHour === 24 ? 0 : rawHour;
  const minute = Number(map.minute ?? 0);

  const isoDate = `${String(year).padStart(4, '0')}-${String(monthNum).padStart(2, '0')}-${String(
    day
  ).padStart(2, '0')}`;

  const shortWeekdayRaw = (map.weekday || 'Mon').slice(0, 3);
  const shortWeekday = (['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].includes(shortWeekdayRaw)
    ? shortWeekdayRaw
    : 'Mon') as ISTSnapshot['shortWeekday'];

  const fullDateLabel = new Intl.DateTimeFormat('en-IN', {
    timeZone: SCHOOL_TIMEZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(now);

  const shortDateLabel = new Intl.DateTimeFormat('en-IN', {
    timeZone: SCHOOL_TIMEZONE,
    day: '2-digit',
    month: 'short',
  }).format(now);

  const monthName = new Intl.DateTimeFormat('en-IN', {
    timeZone: SCHOOL_TIMEZONE,
    month: 'long',
  }).format(now);

  const monthYearLabel = new Intl.DateTimeFormat('en-IN', {
    timeZone: SCHOOL_TIMEZONE,
    month: 'long',
    year: 'numeric',
  }).format(now);

  const timeFormatted = new Intl.DateTimeFormat('en-IN', {
    timeZone: SCHOOL_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
    .format(now)
    .toUpperCase();

  return {
    greeting: getGreetingForHour(hour),
    fullDateLabel,
    timeLabel: `${timeFormatted} IST`,
    shortDateLabel,
    monthYearLabel,
    monthName,
    shortWeekday,
    isoDate,
    year,
    monthIndex,
    day,
    hour,
    minute,
    termLabel: getAcademicTermLabel(monthIndex),
  };
}

export function addDaysToIsoDate(isoDate: string, daysToAdd: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + daysToAdd));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function useISTClock(): ISTSnapshot {
  const [snapshot, setSnapshot] = useState<ISTSnapshot>(() => getISTSnapshot());

  useEffect(() => {
    const sync = () => setSnapshot(getISTSnapshot());
    const interval = window.setInterval(sync, 15_000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') sync();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return snapshot;
}
