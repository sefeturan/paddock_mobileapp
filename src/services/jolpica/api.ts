import type {
  ConstructorStanding,
  Driver,
  DriverStanding,
  QualifyingResult,
  RaceResult,
  RaceWeekend,
  RaceWithResults,
  Standings,
} from '@/types/domain';
import { jolpicaGet, jolpicaGetAllRaces } from './client';
import {
  mapConstructorStanding,
  mapDriver,
  mapDriverStanding,
  mapQualifyingResult,
  mapRaceSummary,
  mapRaceWeekend,
  mapResult,
} from './mappers';
import type { RawMRData, RawStandingsList } from './types';

/**
 * Endpoint functions. Each returns domain types, never raw JSON,
 * so screens and hooks do not depend on the API format.
 */

/** Full calendar of a season with session times. */
export async function fetchSchedule(season: number): Promise<RaceWeekend[]> {
  const races = await jolpicaGetAllRaces(`${season}`);
  return races.map(mapRaceWeekend);
}

/** One race weekend (calendar entry). */
export async function fetchRaceWeekend(season: number, round: number): Promise<RaceWeekend | null> {
  const data = await jolpicaGet(`${season}/${round}`);
  const race = data.RaceTable?.Races[0];
  return race ? mapRaceWeekend(race) : null;
}

export async function fetchRaceResults(season: number, round: number): Promise<RaceResult[]> {
  const races = await jolpicaGetAllRaces(`${season}/${round}/results`, 'Results');
  return (races[0]?.Results ?? []).map(mapResult);
}

export async function fetchQualifying(season: number, round: number): Promise<QualifyingResult[]> {
  const races = await jolpicaGetAllRaces(`${season}/${round}/qualifying`, 'QualifyingResults');
  return (races[0]?.QualifyingResults ?? []).map(mapQualifyingResult);
}

export async function fetchSprintResults(season: number, round: number): Promise<RaceResult[]> {
  const races = await jolpicaGetAllRaces(`${season}/${round}/sprint`, 'SprintResults');
  return (races[0]?.SprintResults ?? []).map(mapResult);
}

/** The most recent completed race of a season, or null if none has finished yet. */
export async function fetchLatestRaceResults(season: number): Promise<RaceWithResults | null> {
  const races = await jolpicaGetAllRaces(`${season}/last/results`, 'Results');
  const race = races[0];
  if (!race || !race.Results?.length) return null;
  return { race: mapRaceSummary(race), results: race.Results.map(mapResult) };
}

/** Winner of every completed race in a season (one result per race). */
export async function fetchSeasonWinners(season: number): Promise<RaceWithResults[]> {
  const races = await jolpicaGetAllRaces(`${season}/results/1`, 'Results');
  return races.map((race) => ({
    race: mapRaceSummary(race),
    results: (race.Results ?? []).map(mapResult),
  }));
}

function firstStandingsList(data: RawMRData): RawStandingsList | undefined {
  return data.StandingsTable?.StandingsLists[0];
}

export async function fetchDriverStandings(season: number): Promise<Standings<DriverStanding>> {
  const data = await jolpicaGet(`${season}/driverstandings`);
  const list = firstStandingsList(data);
  return {
    season,
    round: list ? Number(list.round) : 0,
    entries: (list?.DriverStandings ?? []).map(mapDriverStanding),
  };
}

export async function fetchConstructorStandings(season: number): Promise<Standings<ConstructorStanding>> {
  const data = await jolpicaGet(`${season}/constructorstandings`);
  const list = firstStandingsList(data);
  return {
    season,
    round: list ? Number(list.round) : 0,
    entries: (list?.ConstructorStandings ?? []).map(mapConstructorStanding),
  };
}

/** Championship leader (or champion, once the season is over) of a season. */
export async function fetchDriverChampion(
  season: number,
): Promise<{ round: number; standing: DriverStanding } | null> {
  const data = await jolpicaGet(`${season}/driverstandings/1`);
  const list = firstStandingsList(data);
  const raw = list?.DriverStandings?.[0];
  return list && raw ? { round: Number(list.round), standing: mapDriverStanding(raw) } : null;
}


export async function fetchSeasonDrivers(season: number): Promise<Driver[]> {
  const data = await jolpicaGet(`${season}/drivers`);
  return (data.DriverTable?.Drivers ?? []).map(mapDriver);
}

export async function fetchDriver(driverId: string): Promise<Driver | null> {
  const data = await jolpicaGet(`drivers/${encodeURIComponent(driverId)}`);
  const raw = data.DriverTable?.Drivers[0];
  return raw ? mapDriver(raw) : null;
}

/** All of a driver's race results in one season. */
export async function fetchDriverSeasonResults(driverId: string, season: number): Promise<RaceWithResults[]> {
  const races = await jolpicaGetAllRaces(
    `${season}/drivers/${encodeURIComponent(driverId)}/results`,
    'Results',
  );
  return races.map((race) => ({
    race: mapRaceSummary(race),
    results: (race.Results ?? []).map(mapResult),
  }));
}
