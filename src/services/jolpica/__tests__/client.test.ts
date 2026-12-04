import { jolpicaGet, jolpicaGetAllRaces } from '../client';
import { isJolpicaError } from '../errors';
import { sleep } from '../rateLimiter';

// No real waiting in tests: the rate limiter runs tasks immediately and sleep() only records its argument.
jest.mock('../rateLimiter', () => ({
  createRateLimiter: () => (task: () => Promise<unknown>) => task(),
  sleep: jest.fn(() => Promise.resolve()),
}));

const sleepMock = sleep as jest.MockedFunction<typeof sleep>;

interface FakeResponse {
  ok: boolean;
  status: number;
  headers: { get: (name: string) => string | null };
  json: () => Promise<unknown>;
}

function response(status: number, body: unknown, headers: Record<string, string> = {}): FakeResponse {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (name: string) => headers[name] ?? null },
    json: async () => body,
  };
}

function envelope(extra: Record<string, unknown> = {}, page = { limit: '100', offset: '0', total: '0' }) {
  return { MRData: { ...page, ...extra } };
}

// Typed through its implementation, so it works with both Jest 29 and Jest 30 typings.
const fetchMock = jest.fn(
  (_url: string, _init?: RequestInit): Promise<FakeResponse> => Promise.resolve(response(200, envelope())),
);

beforeEach(() => {
  fetchMock.mockReset();
  sleepMock.mockClear();
  global.fetch = fetchMock as unknown as typeof fetch;
});

describe('jolpicaGet', () => {
  it('requests the JSON endpoint with limit and offset', async () => {
    fetchMock.mockResolvedValueOnce(response(200, envelope()));
    await jolpicaGet('2026/driverstandings', { limit: 30, offset: 60 });
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      'https://api.jolpi.ca/ergast/f1/2026/driverstandings.json?limit=30&offset=60',
    );
  });

  it('retries server errors with exponential backoff, then succeeds', async () => {
    fetchMock
      .mockResolvedValueOnce(response(503, {}))
      .mockResolvedValueOnce(response(502, {}))
      .mockResolvedValueOnce(response(200, envelope({}, { limit: '100', offset: '0', total: '7' })));

    const data = await jolpicaGet('2026');
    expect(data.total).toBe('7');
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(sleepMock.mock.calls.map((call) => call[0])).toEqual([1000, 2000]);
  });

  it('honours Retry-After on 429', async () => {
    fetchMock
      .mockResolvedValueOnce(response(429, {}, { 'Retry-After': '5' }))
      .mockResolvedValueOnce(response(200, envelope()));

    await jolpicaGet('2026');
    expect(sleepMock.mock.calls.map((call) => call[0])).toEqual([5000]);
  });

  it('gives up after three retries with a typed network error', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));

    const error = await jolpicaGet('2026').catch((e: unknown) => e);
    expect(isJolpicaError(error) && error.kind).toBe('network');
    expect(fetchMock).toHaveBeenCalledTimes(4);
    expect(sleepMock.mock.calls.map((call) => call[0])).toEqual([1000, 2000, 4000]);
  });

  it('does not retry a 404', async () => {
    fetchMock.mockResolvedValueOnce(response(404, {}));

    const error = await jolpicaGet('2026/99').catch((e: unknown) => e);
    expect(isJolpicaError(error) && error.kind).toBe('http');
    expect(isJolpicaError(error) && error.status).toBe(404);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(sleepMock).not.toHaveBeenCalled();
  });

  it('rejects a response that is not a Jolpica envelope, without retrying', async () => {
    fetchMock.mockResolvedValueOnce(response(200, { unexpected: true }));

    const error = await jolpicaGet('2026').catch((e: unknown) => e);
    expect(isJolpicaError(error) && error.kind).toBe('parse');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('jolpicaGetAllRaces', () => {
  const race = (round: string, results: string[]) => ({
    season: '2026',
    round,
    raceName: `Race ${round}`,
    Circuit: { circuitId: 'c', circuitName: 'C' },
    date: '2026-03-01',
    Results: results.map((p) => ({
      positionText: p,
      Driver: { driverId: `d${p}`, givenName: 'G', familyName: 'F' },
      Constructor: { constructorId: 'x', name: 'X' },
    })),
  });

  it('follows pages and merges a race that is split across them', async () => {
    fetchMock
      .mockResolvedValueOnce(
        response(
          200,
          envelope({ RaceTable: { Races: [race('1', ['1', '2', '3'])] } }, { limit: '3', offset: '0', total: '5' }),
        ),
      )
      .mockResolvedValueOnce(
        response(
          200,
          envelope(
            { RaceTable: { Races: [race('1', ['4']), race('2', ['1'])] } },
            { limit: '3', offset: '3', total: '5' },
          ),
        ),
      );

    const races = await jolpicaGetAllRaces('2026/results', 'Results');

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1]?.[0]).toContain('offset=3');
    expect(races.map((r) => r.round)).toEqual(['1', '2']);
    expect(races[0]?.Results?.map((r) => r.positionText)).toEqual(['1', '2', '3', '4']);
  });

  it('stops when a page comes back empty', async () => {
    fetchMock.mockResolvedValueOnce(
      response(200, envelope({ RaceTable: { Races: [] } }, { limit: '100', offset: '0', total: '500' })),
    );
    await expect(jolpicaGetAllRaces('2026/results', 'Results')).resolves.toEqual([]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
