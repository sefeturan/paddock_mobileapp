import type { DbAdapter } from './adapter';
import { MIGRATIONS, type Migration } from './migrations';

/**
 * Brings the database schema up to date.
 *
 * SQLite stores an integer in PRAGMA user_version. Each migration with a higher
 * version than the stored one runs inside its own transaction, and the stored
 * version is bumped in the same transaction, so a failed migration leaves the
 * database exactly as it was.
 */
export async function migrate(db: DbAdapter, migrations: Migration[] = MIGRATIONS): Promise<number> {
  // Connection-level settings: run on every open, outside any transaction.
  await db.exec('PRAGMA journal_mode = WAL;');
  await db.exec('PRAGMA foreign_keys = ON;');

  const row = await db.getFirst<{ user_version: number }>('PRAGMA user_version');
  let currentVersion = row?.user_version ?? 0;

  const pending = [...migrations]
    .sort((a, b) => a.version - b.version)
    .filter((migration) => migration.version > currentVersion);

  for (const migration of pending) {
    await db.transaction(async () => {
      await db.exec(migration.up);
      // PRAGMA does not accept bound parameters; version is a trusted integer.
      await db.exec(`PRAGMA user_version = ${Math.trunc(migration.version)};`);
    });
    currentVersion = migration.version;
  }

  return currentVersion;
}
