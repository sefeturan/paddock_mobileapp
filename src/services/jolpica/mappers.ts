import type {
  Circuit,
  Classification,
  Constructor,
  ConstructorStanding,
  Driver,
  DriverStanding,
  QualifyingResult,
  RaceResult,
  RaceSummary,
  RaceWeekend,
  Session,
  SessionType,
} from '@/types/domain';
import { makeRaceId } from '@/utils/raceId';
import type {
  RawCircuit,
  RawConstructor,
  RawConstructorStanding,
  RawDriver,
  RawDriverStanding,
  RawQualifyingResult,
  RawRace,
  RawResult,
  RawSessionTime,
} from './types';

function toInt(value: string | undefined): number | null {
  if (value === undefined || value === '') return null;
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) ? n : null;
}

function toFloat(value: string | undefined): number {
  if (value === undefined || value === '') return 0;
  const n = Number.parseFloat(value);
  return Number.isFinite(n) ? n : 0;
}

/** Combines Jolpica's date + time into an ISO UTC timestamp, or null when no time is published. */
export function toIsoTimestamp(date: string, time: string | undefined): string | null {
  if (!time) return null;
  const normalized = time.endsWith('Z') ? time : `${time}Z`;
  return `${date}T${normalized}`;
}

export function mapCircuit(raw: RawCircuit): Circuit {
  const lat = raw.Location?.lat !== undefined ? Number.parseFloat(raw.Location.lat) : Number.NaN;
  const lng = raw.Location?.long !== undefined ? Number.parseFloat(raw.Location.long) : Number.NaN;
  return {
    id: raw.circuitId,
    name: raw.circuitName,
    locality: raw.Location?.locality ?? '',
    country: raw.Location?.country ?? '',
    latitude: Number.isFinite(lat) ? lat : null,
    longitude: Number.isFinite(lng) ? lng : null,
  };
}

export function mapDriver(raw: RawDriver): Driver {
  return {
    id: raw.driverId,
    code: raw.code ?? null,
    permanentNumber: raw.permanentNumber ?? null,
    givenName: raw.givenName,
    familyName: raw.familyName,
    fullName: `${raw.givenName} ${raw.familyName}`,
    nationality: raw.nationality ?? '',
    dateOfBirth: raw.dateOfBirth ?? null,
  };
}

export function mapConstructor(raw: RawConstructor): Constructor {
  return { id: raw.constructorId, name: raw.name, nationality: raw.nationality ?? '' };
}

function session(type: SessionType, raw: RawSessionTime | undefined): Session | null {
  if (!raw?.date) return null;
  return { type, date: raw.date, startsAt: toIsoTimestamp(raw.date, raw.time) };
}

function sortKey(s: Session): string {
  return s.startsAt ?? `${s.date}T23:59:59Z`;
}

export function mapRaceSummary(raw: RawRace): RaceSummary {
  const season = Number(raw.season);
  const round = Number(raw.round);
  return {
    id: makeRaceId(season, round),
    season,
    round,
    name: raw.raceName,
    circuit: mapCircuit(raw.Circuit),
    date: raw.date,
  };
}

export function mapRaceWeekend(raw: RawRace): RaceWeekend {
  const summary = mapRaceSummary(raw);
  const candidates: (Session | null)[] = [
    session('FP1', raw.FirstPractice),
    session('FP2', raw.SecondPractice),
    session('FP3', raw.ThirdPractice),
    session('SPRINT_QUALIFYING', raw.SprintQualifying ?? raw.SprintShootout),
    session('SPRINT', raw.Sprint),
    session('QUALIFYING', raw.Qualifying),
    session('RACE', { date: raw.date, time: raw.time }),
  ];
  const sessions = candidates
    .filter((s): s is Session => s !== null)
    .sort((a, b) => sortKey(a).localeCompare(sortKey(b)));

  return {
    ...summary,
    startsAt: toIsoTimestamp(raw.date, raw.time),
    sessions,
    hasSprint: raw.Sprint !== undefined,
  };
}

/**
 * Jolpica marks unclassified results in positionText:
 * R = retired, D = disqualified, E = excluded, W = withdrawn, F = failed to qualify, N = not classified.
 */
export function classify(positionText: string, status: string | undefined): Classification {
  const s = (status ?? '').toLowerCase();
  if (s.includes('did not start')) return 'DNS';
  if (/^\d+$/.test(positionText)) return 'CLASSIFIED';
  switch (positionText) {
    case 'R':
      return 'DNF';
    case 'D':
    case 'E':
      return 'DSQ';
    case 'W':
      return 'DNS';
    case 'F':
      return 'DNQ';
    case 'N':
      return 'NC';
    default:
      if (s.includes('disqualified')) return 'DSQ';
      return 'DNF';
  }
}

export function mapResult(raw: RawResult): RaceResult {
  return {
    position: toInt(raw.position),
    positionText: raw.positionText,
    classification: classify(raw.positionText, raw.status),
    carNumber: raw.number ?? null,
    driver: mapDriver(raw.Driver),
    constructor: mapConstructor(raw.Constructor),
    grid: toInt(raw.grid),
    laps: toInt(raw.laps),
    points: toFloat(raw.points),
    status: raw.status ?? '',
    time: raw.Time?.time ?? null,
    fastestLapRank: toInt(raw.FastestLap?.rank),
    fastestLapTime: raw.FastestLap?.Time?.time ?? null,
  };
}

export function mapQualifyingResult(raw: RawQualifyingResult): QualifyingResult {
  return {
    position: toInt(raw.position),
    carNumber: raw.number ?? null,
    driver: mapDriver(raw.Driver),
    constructor: mapConstructor(raw.Constructor),
    q1: raw.Q1 || null,
    q2: raw.Q2 || null,
    q3: raw.Q3 || null,
  };
}

export function mapDriverStanding(raw: RawDriverStanding): DriverStanding {
  return {
    position: toInt(raw.position),
    positionText: raw.positionText,
    points: toFloat(raw.points),
    wins: toInt(raw.wins) ?? 0,
    driver: mapDriver(raw.Driver),
    constructors: (raw.Constructors ?? []).map(mapConstructor),
  };
}

export function mapConstructorStanding(raw: RawConstructorStanding): ConstructorStanding {
  return {
    position: toInt(raw.position),
    positionText: raw.positionText,
    points: toFloat(raw.points),
    wins: toInt(raw.wins) ?? 0,
    constructor: mapConstructor(raw.Constructor),
  };
}
