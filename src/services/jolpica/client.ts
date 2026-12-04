import {
  JOLPICA_BASE_URL,
  PAGE_LIMIT,
  REQUEST_MAX_RETRIES,
  REQUEST_MIN_INTERVAL_MS,
  REQUEST_TIMEOUT_MS,
} from '@/constants/config';
import { tryGetDatabase } from '@/database/connection';
import { META_KEYS, metaRepository } from '@/database/repositories/metaRepository';
import { syncLogRepository } from '@/database/repositories/syncLogRepository';
import { createJolpicaError, isJolpicaError, isRetryable, type JolpicaError } from './errors';
import { createRateLimiter, sleep } from './rateLimiter';
import type { RawEnvelope, RawMRData, RawRace } from './types';

const schedule = createRateLimiter(REQUEST_MIN_INTERVAL_MS);

export interface PageParams {
  limit?: number;
  offset?: number;
}

/** Minimal runtime check that a response really is a Jolpica envelope. */
function isEnvelope(value: unknown): value is RawEnvelope {
  if (typeof value !== 'object' || value === null) return false;
  const mr = (value as { MRData?: unknown }).MRData;
  if (typeof mr !== 'object' || mr === null) return false;
  const data = mr as Record<string, unknown>;
  return typeof data.total === 'string' && typeof data.limit === 'string' && typeof data.offset === 'string';
}

function buildUrl(path: string, { limit = PAGE_LIMIT, offset = 0 }: PageParams): string {
  const clean = path.replace(/^\/+/, '').replace(/\.json$/, '');
  return `${JOLPICA_BASE_URL}/${clean}.json?limit=${limit}&offset=${offset}`;
}

async function fetchOnce(path: string, page: PageParams): Promise<{ data: RawMRData; status: number }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(buildUrl(path, page), {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
  } catch (cause) {
    const aborted = cause instanceof Error && cause.name === 'AbortError';
    throw createJolpicaError(
      aborted ? 'timeout' : 'network',
      path,
      aborted ? 'Request timed out' : 'Network request failed',
    );
  } finally {
    clearTimeout(timer);
  }

  if (response.status === 429) {
    const error = createJolpicaError('rate_limit', path, 'Rate limit reached', 429);
    const retryAfter = Number(response.headers.get('Retry-After'));
    (error as JolpicaError & { retryAfterMs?: number }).retryAfterMs =
      Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : undefined;
    throw error;
  }
  if (!response.ok) {
    throw createJolpicaError('http', path, `HTTP ${response.status}`, response.status);
  }

  let json: unknown;
  try {
    json = await response.json();
  } catch {
    throw createJolpicaError('parse', path, 'Response was not valid JSON', response.status);
  }
  if (!isEnvelope(json)) {
    throw createJolpicaError('parse', path, 'Unexpected response shape', response.status);
  }
  return { data: json.MRData, status: response.status };
}

/** Writes one row to sync_log. Logging must never break a request, so errors are swallowed. */
async function logRequest(
  resource: string,
  outcome: { ok: true; status: number; total: number } | { ok: false; error: JolpicaError },
): Promise<void> {
  const db = tryGetDatabase();
  if (!db) return;
  try {
    if (outcome.ok) {
      await syncLogRepository.insert(db, {
        source: 'jolpica',
        resource,
        status: 'success',
        httpStatus: outcome.status,
        rowCount: outcome.total,
      });
      await metaRepository.set(db, META_KEYS.lastSuccessfulRequestAt, new Date().toISOString());
    } else {
      await syncLogRepository.insert(db, {
        source: 'jolpica',
        resource,
        status: 'error',
        httpStatus: outcome.error.status ?? null,
        message: `${outcome.error.kind}: ${outcome.error.message}`,
      });
    }
  } catch {
    // Ignore logging failures.
  }
}

/**
 * GET one page from Jolpica: paced by the rate limiter, with a timeout and up to
 * three retries (1 s, 2 s, 4 s, or the server's Retry-After) for retryable errors.
 */
export async function jolpicaGet(path: string, page: PageParams = {}): Promise<RawMRData> {
  const resource = `${path}?offset=${page.offset ?? 0}`;
  let attempt = 0;

  for (;;) {
    try {
      const { data, status } = await schedule(() => fetchOnce(path, page));
      void logRequest(resource, { ok: true, status, total: Number(data.total) || 0 });
      return data;
    } catch (cause) {
      const error = isJolpicaError(cause)
        ? cause
        : createJolpicaError('network', path, cause instanceof Error ? cause.message : 'Unknown error');

      if (attempt >= REQUEST_MAX_RETRIES || !isRetryable(error)) {
        void logRequest(resource, { ok: false, error });
        throw error;
      }
      const retryAfterMs = (error as JolpicaError & { retryAfterMs?: number }).retryAfterMs;
      await sleep(retryAfterMs ?? 1000 * 2 ** attempt);
      attempt += 1;
    }
  }
}

type RaceListKey = 'Results' | 'QualifyingResults' | 'SprintResults';

/**
 * Fetches every page of a race-table endpoint and merges races split across pages.
 * Jolpica's limit counts result rows, not races, so one race's results can
 * continue on the next page.
 */
export async function jolpicaGetAllRaces(path: string, listKey?: RaceListKey): Promise<RawRace[]> {
  const byRound = new Map<string, RawRace>();
  let offset = 0;

  for (;;) {
    const data = await jolpicaGet(path, { limit: PAGE_LIMIT, offset });
    const races = data.RaceTable?.Races ?? [];

    for (const race of races) {
      const key = `${race.season}-${race.round}`;
      const existing = byRound.get(key);
      if (!existing) {
        byRound.set(key, { ...race });
      } else if (listKey === 'QualifyingResults') {
        existing.QualifyingResults = [...(existing.QualifyingResults ?? []), ...(race.QualifyingResults ?? [])];
      } else if (listKey) {
        existing[listKey] = [...(existing[listKey] ?? []), ...(race[listKey] ?? [])];
      }
    }

    const total = Number(data.total) || 0;
    const limit = Number(data.limit) || PAGE_LIMIT;
    offset += limit;
    if (offset >= total || races.length === 0) break;
  }

  return [...byRound.values()].sort(
    (a, b) => Number(a.season) - Number(b.season) || Number(a.round) - Number(b.round),
  );
}
