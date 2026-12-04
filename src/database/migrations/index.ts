import { migration001 } from './001_initial';
import type { Migration } from './types';

/** Add new migrations to the end of this list. Never edit a migration that has shipped. */
export const MIGRATIONS: Migration[] = [migration001];

export const LATEST_SCHEMA_VERSION = MIGRATIONS.reduce((max, m) => Math.max(max, m.version), 0);

export type { Migration } from './types';
