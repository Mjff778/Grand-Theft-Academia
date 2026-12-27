import type { LocalDateTime } from './world-clock.ts';

export interface TimeParam {
  start: LocalDateTime;
  paused: boolean;
}

const YEAR = 2026;
/**
 * 14:00 on 13 October 2026, the game's start (design doc 5.16.2). On that date the sun stands 7.5 degrees up at
 * 17:49 within a degree of straight down the main east-west street: the dusk the look was tuned on.
 */
export const DEFAULT_START: LocalDateTime = { year: YEAR, month: 10, day: 13, minute: 14 * 60 };

/** Days in each month of 2026, which is not a leap year. */
const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;

/** "HH:MM" (24 hour, two digits each) as minutes into the day, or null. */
function parseTime(raw: string | null): number | null {
  const m = raw === null ? null : /^(\d{2}):(\d{2})$/.exec(raw);
  if (!m) return null;
  const hours = Number(m[1]);
  const minutes = Number(m[2]);
  return hours < 24 && minutes < 60 ? hours * 60 + minutes : null;
}

/** "MM-DD" in 2026 as month and day, or null. */
function parseDate(raw: string | null): { month: number; day: number } | null {
  const m = raw === null ? null : /^(\d{2})-(\d{2})$/.exec(raw);
  if (!m) return null;
  const month = Number(m[1]);
  const day = Number(m[2]);
  return month >= 1 && month <= 12 && day >= 1 && day <= DAYS[month - 1]! ? { month, day } : null;
}

/**
 * The world clock's start from the query: `time=HH:MM` and `date=MM-DD` (year 2026) override the default start,
 * `clock=paused` stops the clock. A bad value falls back to the default for that parameter alone.
 */
export function timeFromQuery(search: string): TimeParam {
  const params = new URLSearchParams(search);
  const minute = parseTime(params.get('time'));
  const date = parseDate(params.get('date'));
  return {
    start: {
      year: YEAR,
      month: date?.month ?? DEFAULT_START.month,
      day: date?.day ?? DEFAULT_START.day,
      minute: minute ?? DEFAULT_START.minute,
    },
    paused: params.get('clock') === 'paused',
  };
}
