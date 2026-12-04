import type { DbAdapter } from '../adapter';

export interface TableInfo {
  name: string;
  rowCount: number;
}

export interface DatabaseDiagnostics {
  schemaVersion: number;
  foreignKeysEnabled: boolean;
  tables: TableInfo[];
  totalRows: number;
}

/** Read-only information about the database, shown in Settings → Data & storage. */
export const diagnosticsRepository = {
  async read(db: DbAdapter): Promise<DatabaseDiagnostics> {
    const version = await db.getFirst<{ user_version: number }>('PRAGMA user_version');
    const fk = await db.getFirst<{ foreign_keys: number }>('PRAGMA foreign_keys');
    const tableRows = await db.getAll<{ name: string }>(
      `SELECT name FROM sqlite_master
       WHERE type = 'table' AND name NOT LIKE 'sqlite_%'
       ORDER BY name`,
    );

    const tables: TableInfo[] = [];
    for (const { name } of tableRows) {
      // Table names come from sqlite_master, not from user input; quoting guards odd characters.
      const safeName = name.replace(/"/g, '""');
      const count = await db.getFirst<{ n: number }>(`SELECT COUNT(*) AS n FROM "${safeName}"`);
      tables.push({ name, rowCount: count?.n ?? 0 });
    }

    return {
      schemaVersion: version?.user_version ?? 0,
      foreignKeysEnabled: (fk?.foreign_keys ?? 0) === 1,
      tables,
      totalRows: tables.reduce((sum, table) => sum + table.rowCount, 0),
    };
  },
};
