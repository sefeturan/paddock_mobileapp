import { createJolpicaError } from '@/services/jolpica/errors';

import { last } from '../array';
import { errorMessage } from '../errorMessage';
import {
  driverCode,
  driverInitials,
  formatPoints,
  readableTextOn,
  searchable,
  shortDriverName,
  stripAccents,
  withAlpha,
} from '../format';
import { makeRaceId, parseRaceId } from '../raceId';

describe('format helpers', () => {
  it('formats whole and half points', () => {
    expect(formatPoints(25)).toBe('25');
    expect(formatPoints(0.5)).toBe('0.5');
    expect(formatPoints(12.5)).toBe('12.5');
  });

  it('builds short names, initials and three-letter codes', () => {
    const driver = { givenName: 'Max', familyName: 'Verstappen', code: 'VER' };
    expect(shortDriverName(driver)).toBe('M. Verstappen');
    expect(driverInitials(driver)).toBe('MV');
    expect(driverCode(driver)).toBe('VER');
    expect(driverCode({ code: null, familyName: 'Häkkinen' })).toBe('HAK');
  });

  it('makes search accent- and case-insensitive', () => {
    expect(stripAccents('Räikkönen')).toBe('Raikkonen');
    expect(searchable('RÄIKKÖNEN')).toBe('raikkonen');
  });

  it('chooses readable text colours and adds alpha', () => {
    expect(readableTextOn('#FFFFFF')).toBe('#000000');
    expect(readableTextOn('#0B0B0D')).toBe('#FFFFFF');
    expect(withAlpha('#E10600', 1)).toBe('#E10600ff');
    expect(withAlpha('#E10600', 0)).toBe('#E1060000');
  });
});

describe('race ids', () => {
  it('round-trips season and round', () => {
    expect(makeRaceId(2026, 22)).toBe('2026-22');
    expect(parseRaceId('2026-22')).toEqual({ season: 2026, round: 22 });
  });

  it('rejects malformed ids', () => {
    expect(parseRaceId(undefined)).toBeNull();
    expect(parseRaceId('abc')).toBeNull();
    expect(parseRaceId('2026-0')).toBeNull();
    expect(parseRaceId('2026-123')).toBeNull();
  });
});

describe('last', () => {
  it('returns the last element or undefined', () => {
    expect(last([1, 2, 3])).toBe(3);
    expect(last([])).toBeUndefined();
    expect(last(undefined)).toBeUndefined();
  });
});

describe('errorMessage', () => {
  // A stand-in translate function: returns the key plus any parameters.
  const t = (key: string, params?: Record<string, string | number>) =>
    params ? `${key}:${JSON.stringify(params)}` : key;

  it('maps every Jolpica error kind to its own message', () => {
    expect(errorMessage(createJolpicaError('network', 'x', 'm'), t)).toBe('errors.network');
    expect(errorMessage(createJolpicaError('timeout', 'x', 'm'), t)).toBe('errors.timeout');
    expect(errorMessage(createJolpicaError('rate_limit', 'x', 'm', 429), t)).toBe('errors.rateLimit');
    expect(errorMessage(createJolpicaError('http', 'x', 'm', 503), t)).toBe('errors.http:{"status":503}');
    expect(errorMessage(createJolpicaError('parse', 'x', 'm'), t)).toBe('errors.parse');
  });

  it('falls back to a generic message for unknown errors', () => {
    expect(errorMessage(new Error('boom'), t)).toBe('errors.unknown');
    expect(errorMessage('not an error', t)).toBe('errors.unknown');
  });
});
