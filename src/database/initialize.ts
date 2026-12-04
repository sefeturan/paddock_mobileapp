import type { SQLiteDatabase } from 'expo-sqlite';

import { createExpoAdapter } from './adapter';
import { setDatabase } from './connection';
import { migrate } from './migrate';
import { META_KEYS, metaRepository } from './repositories/metaRepository';

export const DATABASE_NAME = 'paddock.db';

/**
 * Runs once when SQLiteProvider opens the database, before any screen renders:
 * apply migrations, register the connection, record launch metadata.
 */
export async function initializeDatabase(db: SQLiteDatabase): Promise<void> {
  const adapter = createExpoAdapter(db);
  await migrate(adapter);
  setDatabase(adapter);

  const now = new Date().toISOString();
  await metaRepository.setIfMissing(adapter, META_KEYS.firstLaunchAt, now);
  await metaRepository.set(adapter, META_KEYS.lastLaunchAt, now);
}
