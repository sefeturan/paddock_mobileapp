import Database from 'better-sqlite3';

import type { DbAdapter, SqlValue } from '@/database/adapter';

/**
 * DbAdapter backed by better-sqlite3, so migrations and repositories can be tested in Node
 * against a real SQLite engine (the app uses expo-sqlite with the same interface).
 */
export function createNodeSqliteAdapter(filename = ':memory:'): DbAdapter & { close: () => void } {
  const db = new Database(filename);

  return {
    getAll: async <T>(sql: string, params: SqlValue[] = []) => db.prepare(sql).all(...params) as T[],
    getFirst: async <T>(sql: string, params: SqlValue[] = []) =>
      (db.prepare(sql).get(...params) as T | undefined) ?? null,
    run: async (sql: string, params: SqlValue[] = []) => {
      const result = db.prepare(sql).run(...params);
      return { changes: result.changes, lastInsertRowId: Number(result.lastInsertRowid) };
    },
    exec: async (sql: string) => {
      db.exec(sql);
    },
    transaction: async (task: () => Promise<void>) => {
      db.exec('BEGIN');
      try {
        await task();
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
    close: () => db.close(),
  };
}
