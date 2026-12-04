import type { SQLiteDatabase } from 'expo-sqlite';

export type SqlValue = string | number | null;

export interface RunResult {
  changes: number;
  lastInsertRowId: number;
}

/**
 * The only database interface repositories depend on.
 * The app implements it with expo-sqlite (below). Phase 3's seed script and
 * Jest tests implement it with better-sqlite3 in Node, so the same SQL can be
 * tested on a computer.
 */
export interface DbAdapter {
  getAll<T>(sql: string, params?: SqlValue[]): Promise<T[]>;
  getFirst<T>(sql: string, params?: SqlValue[]): Promise<T | null>;
  run(sql: string, params?: SqlValue[]): Promise<RunResult>;
  /** Executes one or more statements without parameters (DDL, PRAGMA). */
  exec(sql: string): Promise<void>;
  transaction(task: () => Promise<void>): Promise<void>;
}

export function createExpoAdapter(db: SQLiteDatabase): DbAdapter {
  return {
    getAll: <T>(sql: string, params: SqlValue[] = []) => db.getAllAsync<T>(sql, params),
    getFirst: <T>(sql: string, params: SqlValue[] = []) => db.getFirstAsync<T>(sql, params),
    run: async (sql: string, params: SqlValue[] = []) => {
      const result = await db.runAsync(sql, params);
      return { changes: result.changes, lastInsertRowId: result.lastInsertRowId };
    },
    exec: (sql: string) => db.execAsync(sql),
    transaction: (task: () => Promise<void>) => db.withTransactionAsync(task),
  };
}
