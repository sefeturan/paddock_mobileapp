/**
 * @jest-environment node
 */
import { createNodeSqliteAdapter } from '../../../tests/helpers/nodeSqliteAdapter';
import { migrate } from '../migrate';
import { LATEST_SCHEMA_VERSION, MIGRATIONS } from '../migrations';
import { diagnosticsRepository } from '../repositories/diagnosticsRepository';
import { metaRepository } from '../repositories/metaRepository';
import { syncLogRepository } from '../repositories/syncLogRepository';

const EXPECTED_TABLES = [
  'app_meta',
  'circuit_layouts',
  'circuits',
  'constructor_lineage',
  'constructor_standings',
  'constructors',
  'countries',
  'driver_standings',
  'drivers',
  'external_ids',
  'favorites',
  'qualifying_results',
  'race_sessions',
  'races',
  'results',
  'seasons',
  'sprint_results',
  'sync_log',
];

describe('migrate', () => {
  it('creates all 18 tables and records the schema version', async () => {
    const db = createNodeSqliteAdapter();
    const version = await migrate(db);

    expect(version).toBe(LATEST_SCHEMA_VERSION);
    const info = await diagnosticsRepository.read(db);
    expect(info.schemaVersion).toBe(LATEST_SCHEMA_VERSION);
    expect(info.foreignKeysEnabled).toBe(true);
    expect(info.tables.map((t) => t.name)).toEqual(EXPECTED_TABLES);
    db.close();
  });

  it('is safe to run twice', async () => {
    const db = createNodeSqliteAdapter();
    await migrate(db);
    await expect(migrate(db)).resolves.toBe(LATEST_SCHEMA_VERSION);
    db.close();
  });

  it('rolls back a failing migration and keeps the previous version', async () => {
    const db = createNodeSqliteAdapter();
    await migrate(db);
    const broken = {
      version: LATEST_SCHEMA_VERSION + 1,
      name: 'broken',
      up: 'CREATE TABLE ok_table (id INTEGER); NOT SQL;',
    };

    await expect(migrate(db, [...MIGRATIONS, broken])).rejects.toThrow();
    const row = await db.getFirst<{ user_version: number }>('PRAGMA user_version');
    expect(row?.user_version).toBe(LATEST_SCHEMA_VERSION);
    const leftover = await db.getFirst("SELECT name FROM sqlite_master WHERE name = 'ok_table'");
    expect(leftover).toBeNull();
    db.close();
  });
});

describe('schema constraints', () => {
  it('rejects a favourite that points to a driver that does not exist', async () => {
    const db = createNodeSqliteAdapter();
    await migrate(db);
    await expect(db.run("INSERT INTO favorites (driver_id) VALUES ('nobody')")).rejects.toThrow(/FOREIGN KEY/);
    db.close();
  });

  it('requires exactly one of driver or constructor on a favourite', async () => {
    const db = createNodeSqliteAdapter();
    await migrate(db);
    await expect(db.run('INSERT INTO favorites (driver_id, constructor_id) VALUES (NULL, NULL)')).rejects.toThrow(
      /CHECK/,
    );
    db.close();
  });
});

describe('repositories on the migrated schema', () => {
  it('upserts app_meta values', async () => {
    const db = createNodeSqliteAdapter();
    await migrate(db);
    await metaRepository.set(db, 'k', '1');
    await metaRepository.set(db, 'k', '2');
    await metaRepository.setIfMissing(db, 'k', '3');
    expect(await metaRepository.get(db, 'k')).toBe('2');
    expect(await metaRepository.get(db, 'missing')).toBeNull();
    db.close();
  });

  it('logs requests and summarises them', async () => {
    const db = createNodeSqliteAdapter();
    await migrate(db);
    await syncLogRepository.insert(db, { source: 'jolpica', resource: '2026', status: 'success', httpStatus: 200 });
    await syncLogRepository.insert(db, { source: 'jolpica', resource: '2027', status: 'error', message: 'network' });

    const summary = await syncLogRepository.summary(db);
    expect(summary.total).toBe(2);
    expect(summary.errors).toBe(1);
    expect(summary.lastSuccessAt).not.toBeNull();

    const recent = await syncLogRepository.recent(db, 1);
    expect(recent).toHaveLength(1);
    expect(recent[0]?.resource).toBe('2027');

    await syncLogRepository.clear(db);
    expect((await syncLogRepository.summary(db)).total).toBe(0);
    db.close();
  });
});
