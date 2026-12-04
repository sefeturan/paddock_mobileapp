import type { RaceWeekend, Session, SessionType } from '@/types/domain';
import { todayUtc } from './date';

export type SessionStatus = 'upcoming' | 'in_progress' | 'completed';

/**
 * Typical scheduled length of each session, used only to label a session as
 * "in progress" from its timetable. This is not live timing.
 */
const SESSION_DURATION_MIN: Record<SessionType, number> = {
  FP1: 60,
  FP2: 60,
  FP3: 60,
  SPRINT_QUALIFYING: 45,
  SPRINT: 60,
  QUALIFYING: 60,
  RACE: 120,
};

export function getSessionStatus(session: Session, now: number): SessionStatus {
  if (session.startsAt) {
    const start = Date.parse(session.startsAt);
    const end = start + SESSION_DURATION_MIN[session.type] * 60_000;
    if (now >= end) return 'completed';
    if (now >= start) return 'in_progress';
    return 'upcoming';
  }
  // No published time: compare calendar days only.
  return session.date < todayUtc(now) ? 'completed' : 'upcoming';
}

function raceSession(weekend: RaceWeekend): Session {
  return (
    weekend.sessions.find((s) => s.type === 'RACE') ?? {
      type: 'RACE',
      date: weekend.date,
      startsAt: weekend.startsAt,
    }
  );
}

export type WeekendStatus = 'upcoming' | 'in_progress' | 'completed';

/** A weekend is in progress from its first session until the race ends. */
export function getWeekendStatus(weekend: RaceWeekend, now: number): WeekendStatus {
  if (getSessionStatus(raceSession(weekend), now) === 'completed') return 'completed';
  const first = weekend.sessions[0];
  if (first && getSessionStatus(first, now) !== 'upcoming') return 'in_progress';
  return 'upcoming';
}

/** The first weekend of the schedule that has not finished yet. */
export function findNextWeekend(schedule: RaceWeekend[], now: number): RaceWeekend | null {
  return schedule.find((weekend) => getWeekendStatus(weekend, now) !== 'completed') ?? null;
}

/** The first session of a weekend that has not finished yet. */
export function findNextSession(weekend: RaceWeekend, now: number): Session | null {
  return weekend.sessions.find((s) => getSessionStatus(s, now) !== 'completed') ?? null;
}

/** First day of the weekend (first session), used for date ranges. */
export function weekendStartDate(weekend: RaceWeekend): string {
  return weekend.sessions[0]?.date ?? weekend.date;
}

/** True when every race of the season has been run. */
export function isScheduleComplete(schedule: RaceWeekend[], now: number): boolean {
  return schedule.length > 0 && schedule.every((w) => getWeekendStatus(w, now) === 'completed');
}
