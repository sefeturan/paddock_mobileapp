/**
 * Domain types used by screens and hooks.
 * They are independent of any API: the Jolpica mappers convert raw responses into
 * these shapes, and Phase 3's SQLite repositories will return the same shapes.
 */

export type SessionType =
  | 'FP1'
  | 'FP2'
  | 'FP3'
  | 'SPRINT_QUALIFYING'
  | 'SPRINT'
  | 'QUALIFYING'
  | 'RACE';

export interface Session {
  type: SessionType;
  /** Session day, 'YYYY-MM-DD'. */
  date: string;
  /** Full UTC timestamp when the start time is known, otherwise null (shown as "TBC"). */
  startsAt: string | null;
}

export interface Circuit {
  id: string;
  name: string;
  locality: string;
  country: string;
  latitude: number | null;
  longitude: number | null;
}

/** Route id format for a race: '<season>-<round>', e.g. '2026-22'. */
export type RaceId = string;

export interface RaceWeekend {
  id: RaceId;
  season: number;
  round: number;
  name: string;
  circuit: Circuit;
  /** Race day, 'YYYY-MM-DD'. */
  date: string;
  /** Race start in UTC, or null when the time is not published. */
  startsAt: string | null;
  /** All sessions in chronological order, the race last. */
  sessions: Session[];
  hasSprint: boolean;
}

export interface Driver {
  id: string;
  code: string | null;
  permanentNumber: string | null;
  givenName: string;
  familyName: string;
  fullName: string;
  nationality: string;
  dateOfBirth: string | null;
}

export interface Constructor {
  id: string;
  name: string;
  nationality: string;
}

/** How a result should be labelled, derived from Jolpica's positionText and status. */
export type Classification = 'CLASSIFIED' | 'DNF' | 'DNS' | 'DSQ' | 'NC' | 'DNQ';

export interface RaceResult {
  position: number | null;
  positionText: string;
  classification: Classification;
  carNumber: string | null;
  driver: Driver;
  constructor: Constructor;
  grid: number | null;
  laps: number | null;
  points: number;
  /** Raw status from the source, e.g. 'Finished', '+1 Lap', 'Engine'. */
  status: string;
  /** Winner's race time or the gap to the winner. */
  time: string | null;
  fastestLapRank: number | null;
  fastestLapTime: string | null;
}

export interface QualifyingResult {
  position: number | null;
  carNumber: string | null;
  driver: Driver;
  constructor: Constructor;
  q1: string | null;
  q2: string | null;
  q3: string | null;
}

export interface RaceSummary {
  id: RaceId;
  season: number;
  round: number;
  name: string;
  circuit: Circuit;
  date: string;
}

export interface RaceWithResults {
  race: RaceSummary;
  results: RaceResult[];
}

export interface DriverStanding {
  position: number | null;
  positionText: string;
  points: number;
  wins: number;
  driver: Driver;
  constructors: Constructor[];
}

export interface ConstructorStanding {
  position: number | null;
  positionText: string;
  points: number;
  wins: number;
  constructor: Constructor;
}

export interface Standings<T> {
  season: number;
  /** Round after which these standings apply. */
  round: number;
  entries: T[];
}
