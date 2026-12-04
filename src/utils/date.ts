/**
 * Date formatting. All stored times are UTC; they are formatted in the user's
 * time zone (device or UTC, from Settings) with Intl.DateTimeFormat.
 *
 * Date-only values ('YYYY-MM-DD') have no time zone, so they are anchored at
 * 12:00 UTC and formatted in UTC: the printed day can never shift.
 */

export interface DateContext {
  locale: string;
  /** IANA zone, e.g. 'Europe/Istanbul'. undefined means the device default. */
  timeZone: string | undefined;
}

const formatterCache = new Map<string, Intl.DateTimeFormat>();

function formatter(locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `${locale}|${JSON.stringify(options)}`;
  let f = formatterCache.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat(locale, options);
    formatterCache.set(key, f);
  }
  return f;
}

function dateOnly(date: string): Date {
  return new Date(`${date}T12:00:00Z`);
}

/** '8 Mar' */
export function formatDayMonth(date: string, locale: string): string {
  return formatter(locale, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(dateOnly(date));
}

/** 'Sunday, 29 November 2026' */
export function formatLongDate(date: string, locale: string): string {
  return formatter(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dateOnly(date));
}

/** 'March' */
export function formatMonth(date: string, locale: string): string {
  return formatter(locale, { month: 'long', timeZone: 'UTC' }).format(dateOnly(date));
}

/** '6–8 Mar' or '30 Oct – 1 Nov' */
export function formatDateRange(start: string, end: string, locale: string): string {
  if (start === end) return formatDayMonth(end, locale);
  const sameMonth = start.slice(0, 7) === end.slice(0, 7);
  if (sameMonth) {
    const startDay = formatter(locale, { day: 'numeric', timeZone: 'UTC' }).format(dateOnly(start));
    return `${startDay}–${formatDayMonth(end, locale)}`;
  }
  return `${formatDayMonth(start, locale)} – ${formatDayMonth(end, locale)}`;
}

/** 'Sat 14:30' in the chosen time zone. */
export function formatWeekdayTime(iso: string, ctx: DateContext): string {
  return formatter(ctx.locale, {
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: ctx.timeZone,
  }).format(new Date(iso));
}

/** 'Sat 28 Nov, 14:30' in the chosen time zone. */
export function formatDateTime(iso: string, ctx: DateContext): string {
  return formatter(ctx.locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: ctx.timeZone,
  }).format(new Date(iso));
}

/** '28 Nov 2026, 14:30:05' — used for the request log. */
export function formatTimestamp(iso: string, ctx: DateContext): string {
  return formatter(ctx.locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: ctx.timeZone,
  }).format(new Date(iso));
}

/** Age in whole years on a given day (default: today). */
export function ageOn(dateOfBirth: string, on: Date = new Date()): number {
  const birth = dateOnly(dateOfBirth);
  let age = on.getUTCFullYear() - birth.getUTCFullYear();
  const beforeBirthday =
    on.getUTCMonth() < birth.getUTCMonth() ||
    (on.getUTCMonth() === birth.getUTCMonth() && on.getUTCDate() < birth.getUTCDate());
  if (beforeBirthday) age -= 1;
  return age;
}

/** Today's date in UTC, 'YYYY-MM-DD'. */
export function todayUtc(now: number = Date.now()): string {
  return new Date(now).toISOString().slice(0, 10);
}
