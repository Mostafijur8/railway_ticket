const DHAKA_TIME_ZONE = 'Asia/Dhaka';
const DAY_IN_MS = 86_400_000;

/** Parse a YYYY-MM-DD string as a UTC calendar date without applying a local timezone. */
export function parseDateOnly(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString().slice(0, 10) === value ? parsed : null;
}

export function todayInDhaka(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: DHAKA_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function weekdayOfDate(value: string): number {
  return parseDateOnly(value)!.getUTCDay();
}

export function isPastJourneyDate(value: string, now = new Date()): boolean {
  return value < todayInDhaka(now);
}

/** Add minutes to an HH:mm clock value, returning the wrapped time and day offset. */
export function addMinutesToClock(value: string, offsetMinutes: number): { time: string; dayOffset: number } {
  const [hour, minute] = value.split(':').map(Number);
  const total = hour * 60 + minute + offsetMinutes;
  const dayOffset = Math.floor(total / 1440);
  const normalized = ((total % 1440) + 1440) % 1440;
  const resultHour = Math.floor(normalized / 60);
  const resultMinute = normalized % 60;
  return {
    time: `${String(resultHour).padStart(2, '0')}:${String(resultMinute).padStart(2, '0')}`,
    dayOffset,
  };
}

/** Convert a Dhaka-local journey date, clock time, and day offset into an absolute Date. */
export function journeyDateTime(dateOnly: string, time: string, dayOffset = 0): Date {
  return new Date(new Date(`${dateOnly}T${time}:00+06:00`).getTime() + dayOffset * DAY_IN_MS);
}

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  if (hours === 0) return `${remaining}m`;
  if (remaining === 0) return `${hours}h`;
  return `${hours}h ${remaining}m`;
}
