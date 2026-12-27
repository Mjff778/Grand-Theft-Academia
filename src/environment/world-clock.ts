/** Game time runs 30 times faster than real time: 2 real seconds = 1 game minute, 48 minutes = 1 day. */
export const GAME_SECONDS_PER_REAL_SECOND = 30;

const MINUTES_PER_DAY = 1440;

/** Local date and time. month is 1–12; minute is 0 ≤ minute < 1440, fractional allowed. */
export interface LocalDateTime {
  year: number;
  month: number;
  day: number;
  minute: number;
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function daysInMonth(year: number, month: number): number {
  if (month === 2) return isLeapYear(year) ? 29 : 28;
  return month === 4 || month === 6 || month === 9 || month === 11 ? 30 : 31;
}

/** Moves a calendar date forward by whole days, rolling over months and years. */
function addDays(date: { year: number; month: number; day: number }, days: number): void {
  for (let i = 0; i < days; i++) {
    date.day++;
    if (date.day > daysInMonth(date.year, date.month)) {
      date.day = 1;
      date.month++;
      if (date.month > 12) {
        date.month = 1;
        date.year++;
      }
    }
  }
}

export class WorldClock {
  private state: LocalDateTime;

  /** When true, advance() does nothing. */
  paused = false;

  constructor(start: LocalDateTime) {
    this.state = { ...start };
  }

  /** Advances by realSeconds × GAME_SECONDS_PER_REAL_SECOND unless paused; rolls the date over midnight. */
  advance(realSeconds: number): void {
    if (this.paused) return;
    if (!Number.isFinite(realSeconds) || realSeconds < 0) return;
    const gameMinutes = (realSeconds * GAME_SECONDS_PER_REAL_SECOND) / 60;
    const total = this.state.minute + gameMinutes;
    const wholeDays = Math.floor(total / MINUTES_PER_DAY);
    this.state.minute = total - wholeDays * MINUTES_PER_DAY;
    if (wholeDays > 0) addDays(this.state, wholeDays);
  }

  /** A copy of the current local date and time; mutating it does not affect the clock. */
  get now(): LocalDateTime {
    return { ...this.state };
  }

  /** Jumps to minute (0–1440) of the current day. The date never changes; values are clamped to [0, 1440). */
  setMinute(minute: number): void {
    this.state.minute = Math.min(Math.max(minute, 0), MINUTES_PER_DAY - 1e-6);
  }
}
