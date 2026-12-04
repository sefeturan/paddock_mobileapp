import type { RaceId } from '@/types/domain';

export function makeRaceId(season: number, round: number): RaceId {
  return `${season}-${round}`;
}

/** Parses '2026-22' into { season: 2026, round: 22 }; returns null for anything else. */
export function parseRaceId(id: string | undefined): { season: number; round: number } | null {
  if (!id) return null;
  const match = /^(\d{4})-(\d{1,2})$/.exec(id);
  if (!match) return null;
  const season = Number(match[1]);
  const round = Number(match[2]);
  if (round < 1) return null;
  return { season, round };
}
