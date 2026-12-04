import type { DbAdapter } from '../adapter';

/** Simple key/value pairs about the app's data (data version, first launch, last sync). */
export const metaRepository = {
  async get(db: DbAdapter, key: string): Promise<string | null> {
    const row = await db.getFirst<{ value: string }>('SELECT value FROM app_meta WHERE key = ?', [key]);
    return row?.value ?? null;
  },

  async set(db: DbAdapter, key: string, value: string): Promise<void> {
    await db.run(
      'INSERT INTO app_meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
      [key, value],
    );
  },

  /** Sets the key only if it does not exist yet (for example, the first-launch time). */
  async setIfMissing(db: DbAdapter, key: string, value: string): Promise<void> {
    await db.run('INSERT OR IGNORE INTO app_meta (key, value) VALUES (?, ?)', [key, value]);
  },
};

export const META_KEYS = {
  firstLaunchAt: 'first_launch_at',
  lastLaunchAt: 'last_launch_at',
  lastSuccessfulRequestAt: 'last_successful_request_at',
} as const;
