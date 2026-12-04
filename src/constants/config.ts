/** Jolpica-F1 (Ergast-compatible) API. Data licence: CC BY-NC-SA 4.0, non-commercial use. */
export const JOLPICA_BASE_URL = 'https://api.jolpi.ca/ergast/f1';

/** First season browsable in the app (History, season pickers). */
export const FIRST_SEASON = 1990;

/** The season the app opens on. Jolpica publishes a season's calendar before it starts. */
export const CURRENT_SEASON = new Date().getFullYear();

/** All selectable seasons, newest first. */
export const SEASONS: number[] = Array.from(
  { length: CURRENT_SEASON - FIRST_SEASON + 1 },
  (_, index) => CURRENT_SEASON - index,
);

/** Request pacing: at most 2 requests per second (Jolpica allows a burst of 4/s). */
export const REQUEST_MIN_INTERVAL_MS = 500;
export const REQUEST_TIMEOUT_MS = 10_000;
export const REQUEST_MAX_RETRIES = 3;

/** Jolpica's maximum page size. */
export const PAGE_LIMIT = 100;

/** How long current-season data is considered fresh. */
export const CURRENT_SEASON_STALE_MS = 5 * 60 * 1000;

/** Keep the request log small. */
export const SYNC_LOG_MAX_ROWS = 200;
