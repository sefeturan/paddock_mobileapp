import { SYNC_LOG_MAX_ROWS } from '@/constants/config';
import type { DbAdapter } from '../adapter';

export interface SyncLogEntry {
  id: number;
  source: string;
  resource: string;
  status: 'success' | 'error';
  httpStatus: number | null;
  rowCount: number | null;
  message: string | null;
  fetchedAt: string;
}

export interface NewSyncLogEntry {
  source: string;
  resource: string;
  status: 'success' | 'error';
  httpStatus?: number | null;
  rowCount?: number | null;
  message?: string | null;
}

interface SyncLogRow {
  id: number;
  source: string;
  resource: string;
  status: 'success' | 'error';
  http_status: number | null;
  row_count: number | null;
  message: string | null;
  fetched_at: string;
}

function toEntry(row: SyncLogRow): SyncLogEntry {
  return {
    id: row.id,
    source: row.source,
    resource: row.resource,
    status: row.status,
    httpStatus: row.http_status,
    rowCount: row.row_count,
    message: row.message,
    fetchedAt: row.fetched_at,
  };
}

/** Every API request is written here, so the app can show what was fetched and when. */
export const syncLogRepository = {
  async insert(db: DbAdapter, entry: NewSyncLogEntry): Promise<void> {
    await db.run(
      `INSERT INTO sync_log (source, resource, status, http_status, row_count, message, fetched_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        entry.source,
        entry.resource,
        entry.status,
        entry.httpStatus ?? null,
        entry.rowCount ?? null,
        entry.message ?? null,
        new Date().toISOString(),
      ],
    );
    // Keep only the newest rows.
    await db.run(
      `DELETE FROM sync_log WHERE id NOT IN (SELECT id FROM sync_log ORDER BY id DESC LIMIT ?)`,
      [SYNC_LOG_MAX_ROWS],
    );
  },

  async recent(db: DbAdapter, limit = 10): Promise<SyncLogEntry[]> {
    const rows = await db.getAll<SyncLogRow>('SELECT * FROM sync_log ORDER BY id DESC LIMIT ?', [limit]);
    return rows.map(toEntry);
  },

  async summary(db: DbAdapter): Promise<{ total: number; errors: number; lastSuccessAt: string | null }> {
    const row = await db.getFirst<{ total: number; errors: number; last_success_at: string | null }>(
      `SELECT COUNT(*) AS total,
              COALESCE(SUM(CASE WHEN status = 'error' THEN 1 ELSE 0 END), 0) AS errors,
              MAX(CASE WHEN status = 'success' THEN fetched_at END) AS last_success_at
       FROM sync_log`,
    );
    return {
      total: row?.total ?? 0,
      errors: row?.errors ?? 0,
      lastSuccessAt: row?.last_success_at ?? null,
    };
  },

  async clear(db: DbAdapter): Promise<void> {
    await db.run('DELETE FROM sync_log');
  },
};
