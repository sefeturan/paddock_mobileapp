import type { RaceWeekend, Session } from '@/types/domain';

import {
  findNextSession,
  findNextWeekend,
  getSessionStatus,
  getWeekendStatus,
  isScheduleComplete,
  weekendStartDate,
} from '../sessions';

const at = (iso: string) => Date.parse(iso);

function weekend(round: number, sessions: Session[], date: string): RaceWeekend {
  return {
    id: `2026-${round}`,
    season: 2026,
    round,
    name: `Round ${round} Grand Prix`,
    circuit: { id: 'c', name: 'Circuit', locality: 'Town', country: 'Country', latitude: null, longitude: null },
    date,
    startsAt: sessions.find((s) => s.type === 'RACE')?.startsAt ?? null,
    sessions,
    hasSprint: sessions.some((s) => s.type === 'SPRINT'),
  };
}

// A sprint weekend in chronological order (times from the 2026 Chinese GP calendar).
const sprintWeekend = weekend(
  2,
  [
    { type: 'FP1', date: '2026-03-13', startsAt: '2026-03-13T03:30:00Z' },
    { type: 'SPRINT_QUALIFYING', date: '2026-03-13', startsAt: '2026-03-13T07:30:00Z' },
    { type: 'SPRINT', date: '2026-03-14', startsAt: '2026-03-14T03:00:00Z' },
    { type: 'QUALIFYING', date: '2026-03-14', startsAt: '2026-03-14T07:00:00Z' },
    { type: 'RACE', date: '2026-03-15', startsAt: '2026-03-15T07:00:00Z' },
  ],
  '2026-03-15',
);

describe('getSessionStatus', () => {
  const quali: Session = { type: 'QUALIFYING', date: '2026-03-14', startsAt: '2026-03-14T07:00:00Z' };

  it('is upcoming before the start', () => {
    expect(getSessionStatus(quali, at('2026-03-14T06:59:59Z'))).toBe('upcoming');
  });

  it('is in progress from the start until the scheduled length (60 min) has passed', () => {
    expect(getSessionStatus(quali, at('2026-03-14T07:00:00Z'))).toBe('in_progress');
    expect(getSessionStatus(quali, at('2026-03-14T07:59:59Z'))).toBe('in_progress');
  });

  it('is completed after the scheduled length', () => {
    expect(getSessionStatus(quali, at('2026-03-14T08:00:00Z'))).toBe('completed');
  });

  it('uses calendar days when no start time is published', () => {
    const noTime: Session = { type: 'RACE', date: '2026-03-15', startsAt: null };
    expect(getSessionStatus(noTime, at('2026-03-15T23:00:00Z'))).toBe('upcoming');
    expect(getSessionStatus(noTime, at('2026-03-16T00:00:01Z'))).toBe('completed');
  });
});

describe('getWeekendStatus', () => {
  it('is upcoming before the first session', () => {
    expect(getWeekendStatus(sprintWeekend, at('2026-03-12T00:00:00Z'))).toBe('upcoming');
  });

  it('is in progress between the first session and the end of the race', () => {
    expect(getWeekendStatus(sprintWeekend, at('2026-03-14T05:00:00Z'))).toBe('in_progress');
  });

  it('is completed once the race (120 min) is over', () => {
    expect(getWeekendStatus(sprintWeekend, at('2026-03-15T09:00:00Z'))).toBe('completed');
  });
});

describe('next weekend and next session', () => {
  const later = weekend(3, [{ type: 'RACE', date: '2026-03-29', startsAt: '2026-03-29T05:00:00Z' }], '2026-03-29');

  it('picks the first weekend that has not finished', () => {
    expect(findNextWeekend([sprintWeekend, later], at('2026-03-15T10:00:00Z'))?.round).toBe(3);
  });

  it('returns null after the last race', () => {
    expect(findNextWeekend([sprintWeekend, later], at('2026-04-01T00:00:00Z'))).toBeNull();
  });

  it('treats a running session as the next session', () => {
    expect(findNextSession(sprintWeekend, at('2026-03-14T03:30:00Z'))?.type).toBe('SPRINT');
  });

  it('uses the first session as the weekend start date', () => {
    expect(weekendStartDate(sprintWeekend)).toBe('2026-03-13');
  });

  it('reports a schedule as complete only when every race is over', () => {
    expect(isScheduleComplete([sprintWeekend, later], at('2026-03-20T00:00:00Z'))).toBe(false);
    expect(isScheduleComplete([sprintWeekend, later], at('2026-04-01T00:00:00Z'))).toBe(true);
    expect(isScheduleComplete([], at('2026-04-01T00:00:00Z'))).toBe(false);
  });
});
