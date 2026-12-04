import type { Driver } from '@/types/domain';

/** 25 → '25', 0.5 → '0.5', 12.5 → '12.5' */
export function formatPoints(points: number): string {
  return Number.isInteger(points) ? String(points) : points.toFixed(1);
}

/** 'M. Verstappen' */
export function shortDriverName(driver: Pick<Driver, 'givenName' | 'familyName'>): string {
  const initial = driver.givenName.trim().charAt(0);
  return initial ? `${initial}. ${driver.familyName}` : driver.familyName;
}

/** 'MV' — used by the avatar. */
export function driverInitials(driver: Pick<Driver, 'givenName' | 'familyName'>): string {
  return `${driver.givenName.trim().charAt(0)}${driver.familyName.trim().charAt(0)}`.toUpperCase();
}

/** Three-letter code, or the first three letters of the family name for older drivers. */
export function driverCode(driver: Pick<Driver, 'code' | 'familyName'>): string {
  if (driver.code) return driver.code;
  return stripAccents(driver.familyName)
    .replace(/[^A-Za-z]/g, '')
    .slice(0, 3)
    .toUpperCase();
}

/** Picks black or white text for a solid background colour (#RRGGBB). */
export function readableTextOn(hex: string): '#000000' | '#FFFFFF' {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!match || !match[1]) return '#FFFFFF';
  const value = Number.parseInt(match[1], 16);
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? '#000000' : '#FFFFFF';
}

/** Adds an alpha channel to #RRGGBB, e.g. withAlpha('#E10600', 0.2). */
export function withAlpha(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const a = Math.round(Math.min(1, Math.max(0, alpha)) * 255)
    .toString(16)
    .padStart(2, '0');
  return `#${clean}${a}`;
}

/** Case- and accent-insensitive text used for search. */
export function searchable(text: string): string {
  return stripAccents(text).toLowerCase();
}

/** 'Räikkönen' → 'Raikkonen'. Falls back to the original text if normalize is unavailable. */
export function stripAccents(text: string): string {
  if (typeof text.normalize !== 'function') return text;
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
