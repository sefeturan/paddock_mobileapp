import { classify, mapDriverStanding, mapRaceWeekend, mapResult, toIsoTimestamp } from '../mappers';
import type { RawRace, RawResult } from '../types';

const driver = { driverId: 'max_verstappen', givenName: 'Max', familyName: 'Verstappen', code: 'VER' };
const team = { constructorId: 'red_bull', name: 'Red Bull' };

describe('classify', () => {
  it('treats numeric position text as classified', () => {
    expect(classify('1', 'Finished')).toBe('CLASSIFIED');
    expect(classify('15', '+1 Lap')).toBe('CLASSIFIED');
  });

  it('maps Jolpica position letters', () => {
    expect(classify('R', 'Engine')).toBe('DNF');
    expect(classify('D', 'Disqualified')).toBe('DSQ');
    expect(classify('E', 'Excluded')).toBe('DSQ');
    expect(classify('W', 'Withdrew')).toBe('DNS');
    expect(classify('F', 'Did not qualify')).toBe('DNQ');
    expect(classify('N', 'Not classified')).toBe('NC');
  });

  it('prefers "Did not start" from the status text', () => {
    expect(classify('R', 'Did not start')).toBe('DNS');
  });
});

describe('toIsoTimestamp', () => {
  it('combines date and time in UTC', () => {
    expect(toIsoTimestamp('2026-03-07', '05:00:00Z')).toBe('2026-03-07T05:00:00Z');
    expect(toIsoTimestamp('2026-03-07', '05:00:00')).toBe('2026-03-07T05:00:00Z');
  });

  it('returns null when no time is published', () => {
    expect(toIsoTimestamp('1995-03-26', undefined)).toBeNull();
  });
});

describe('mapRaceWeekend', () => {
  const raw: RawRace = {
    season: '2026',
    round: '2',
    raceName: 'Chinese Grand Prix',
    Circuit: {
      circuitId: 'shanghai',
      circuitName: 'Shanghai International Circuit',
      Location: { lat: '31.3389', long: '121.22', locality: 'Shanghai', country: 'China' },
    },
    date: '2026-03-15',
    time: '07:00:00Z',
    FirstPractice: { date: '2026-03-13', time: '03:30:00Z' },
    Qualifying: { date: '2026-03-14', time: '07:00:00Z' },
    Sprint: { date: '2026-03-14', time: '03:00:00Z' },
    SprintQualifying: { date: '2026-03-13', time: '07:30:00Z' },
  };

  it('orders sessions by start time, with the sprint before qualifying', () => {
    const weekend = mapRaceWeekend(raw);
    expect(weekend.sessions.map((s) => s.type)).toEqual(['FP1', 'SPRINT_QUALIFYING', 'SPRINT', 'QUALIFYING', 'RACE']);
    expect(weekend.hasSprint).toBe(true);
    expect(weekend.id).toBe('2026-2');
    expect(weekend.startsAt).toBe('2026-03-15T07:00:00Z');
    expect(weekend.circuit.latitude).toBeCloseTo(31.3389);
  });

  it('reads the 2023 "SprintShootout" name as sprint qualifying', () => {
    const shootout: RawRace = { ...raw, SprintQualifying: undefined, SprintShootout: { date: '2026-03-13' } };
    expect(mapRaceWeekend(shootout).sessions.some((s) => s.type === 'SPRINT_QUALIFYING')).toBe(true);
  });

  it('handles an old race with no session times', () => {
    const old: RawRace = {
      season: '1990',
      round: '1',
      raceName: 'United States Grand Prix',
      Circuit: { circuitId: 'phoenix', circuitName: 'Phoenix street circuit' },
      date: '1990-03-11',
    };
    const weekend = mapRaceWeekend(old);
    expect(weekend.sessions).toEqual([{ type: 'RACE', date: '1990-03-11', startsAt: null }]);
    expect(weekend.circuit.latitude).toBeNull();
    expect(weekend.hasSprint).toBe(false);
  });
});

describe('mapResult', () => {
  it('converts numbers and keeps the raw status', () => {
    const raw: RawResult = {
      number: '1',
      position: '1',
      positionText: '1',
      points: '25',
      Driver: driver,
      Constructor: team,
      grid: '1',
      laps: '56',
      status: 'Finished',
      Time: { millis: '5520000', time: '1:32:00.000' },
      FastestLap: { rank: '1', lap: '40', Time: { time: '1:35.000' } },
    };
    const result = mapResult(raw);
    expect(result).toMatchObject({
      position: 1,
      classification: 'CLASSIFIED',
      points: 25,
      grid: 1,
      laps: 56,
      time: '1:32:00.000',
      fastestLapRank: 1,
      fastestLapTime: '1:35.000',
    });
    expect(result.driver.fullName).toBe('Max Verstappen');
  });

  it('keeps half points and missing values', () => {
    const raw: RawResult = { positionText: 'R', points: '0.5', Driver: driver, Constructor: team, status: 'Gearbox' };
    const result = mapResult(raw);
    expect(result.points).toBe(0.5);
    expect(result.position).toBeNull();
    expect(result.classification).toBe('DNF');
    expect(result.time).toBeNull();
  });
});

describe('mapDriverStanding', () => {
  it('keeps every constructor of the season, in order', () => {
    const standing = mapDriverStanding({
      position: '3',
      positionText: '3',
      points: '200',
      wins: '2',
      Driver: driver,
      Constructors: [team, { constructorId: 'rb', name: 'RB' }],
    });
    expect(standing.position).toBe(3);
    expect(standing.wins).toBe(2);
    expect(standing.constructors.map((c) => c.id)).toEqual(['red_bull', 'rb']);
  });
});
