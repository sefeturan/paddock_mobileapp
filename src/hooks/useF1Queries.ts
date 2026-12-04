import { useQuery } from '@tanstack/react-query';

import { CURRENT_SEASON, CURRENT_SEASON_STALE_MS } from '@/constants/config';
import * as api from '@/services/jolpica/api';

/**
 * TanStack Query hooks: the only way screens get F1 data.
 * In Phase 3 these query functions switch from Jolpica to the local SQLite
 * repositories, and the screens stay unchanged.
 */

export const queryKeys = {
  schedule: (season: number) => ['schedule', season] as const,
  raceWeekend: (season: number, round: number) => ['raceWeekend', season, round] as const,
  raceResults: (season: number, round: number) => ['raceResults', season, round] as const,
  qualifying: (season: number, round: number) => ['qualifying', season, round] as const,
  sprint: (season: number, round: number) => ['sprint', season, round] as const,
  latestResults: (season: number) => ['latestResults', season] as const,
  seasonWinners: (season: number) => ['seasonWinners', season] as const,
  driverStandings: (season: number) => ['driverStandings', season] as const,
  constructorStandings: (season: number) => ['constructorStandings', season] as const,
  driverChampion: (season: number) => ['driverChampion', season] as const,
  seasonDrivers: (season: number) => ['seasonDrivers', season] as const,
  driver: (driverId: string) => ['driver', driverId] as const,
  driverSeasonResults: (driverId: string, season: number) =>
    ['driverSeasonResults', driverId, season] as const,
};

/** Past seasons never change, so they are never refetched while the app runs. */
function staleTimeFor(season: number): number {
  return season < CURRENT_SEASON ? Number.POSITIVE_INFINITY : CURRENT_SEASON_STALE_MS;
}

export function useSchedule(season: number) {
  return useQuery({
    queryKey: queryKeys.schedule(season),
    queryFn: () => api.fetchSchedule(season),
    staleTime: staleTimeFor(season),
  });
}

export function useRaceWeekend(season: number, round: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.raceWeekend(season, round),
    queryFn: () => api.fetchRaceWeekend(season, round),
    staleTime: staleTimeFor(season),
    enabled,
  });
}

export function useRaceResults(season: number, round: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.raceResults(season, round),
    queryFn: () => api.fetchRaceResults(season, round),
    staleTime: staleTimeFor(season),
    enabled,
  });
}

export function useQualifying(season: number, round: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.qualifying(season, round),
    queryFn: () => api.fetchQualifying(season, round),
    staleTime: staleTimeFor(season),
    enabled,
  });
}

export function useSprintResults(season: number, round: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.sprint(season, round),
    queryFn: () => api.fetchSprintResults(season, round),
    staleTime: staleTimeFor(season),
    enabled,
  });
}

export function useLatestRaceResults(season: number) {
  return useQuery({
    queryKey: queryKeys.latestResults(season),
    queryFn: () => api.fetchLatestRaceResults(season),
    staleTime: staleTimeFor(season),
  });
}

export function useSeasonWinners(season: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.seasonWinners(season),
    queryFn: () => api.fetchSeasonWinners(season),
    staleTime: staleTimeFor(season),
    enabled,
  });
}

export function useDriverStandings(season: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.driverStandings(season),
    queryFn: () => api.fetchDriverStandings(season),
    staleTime: staleTimeFor(season),
    enabled,
  });
}

export function useConstructorStandings(season: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.constructorStandings(season),
    queryFn: () => api.fetchConstructorStandings(season),
    staleTime: staleTimeFor(season),
    enabled,
  });
}

export function useDriverChampion(season: number) {
  return useQuery({
    queryKey: queryKeys.driverChampion(season),
    queryFn: () => api.fetchDriverChampion(season),
    staleTime: staleTimeFor(season),
  });
}


export function useSeasonDrivers(season: number) {
  return useQuery({
    queryKey: queryKeys.seasonDrivers(season),
    queryFn: () => api.fetchSeasonDrivers(season),
    staleTime: staleTimeFor(season),
  });
}

export function useDriver(driverId: string) {
  return useQuery({
    queryKey: queryKeys.driver(driverId),
    queryFn: () => api.fetchDriver(driverId),
    staleTime: Number.POSITIVE_INFINITY,
    enabled: driverId.length > 0,
  });
}

export function useDriverSeasonResults(driverId: string, season: number) {
  return useQuery({
    queryKey: queryKeys.driverSeasonResults(driverId, season),
    queryFn: () => api.fetchDriverSeasonResults(driverId, season),
    staleTime: staleTimeFor(season),
    enabled: driverId.length > 0,
  });
}
