import type { DbAdapter } from './adapter';

/**
 * Holds the open database for code that runs outside React components
 * (the Jolpica client, repositories called from query functions).
 * It is set once, in the SQLiteProvider's onInit, before any screen renders.
 */
let current: DbAdapter | null = null;

export function setDatabase(db: DbAdapter): void {
  current = db;
}

export function getDatabase(): DbAdapter {
  if (!current) {
    throw new Error('Database is not initialised yet. Is the app wrapped in SQLiteProvider?');
  }
  return current;
}

export function tryGetDatabase(): DbAdapter | null {
  return current;
}
