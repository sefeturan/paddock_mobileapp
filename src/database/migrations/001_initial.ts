import type { Migration } from './types';

/**
 * Migration 001 — the complete Paddock schema (18 tables).
 * Reference tables are filled by the bundled seed in Phase 3. In Phase 2 the app
 * already writes to sync_log and app_meta.
 */
export const migration001: Migration = {
  version: 1,
  name: 'initial_schema',
  up: `
CREATE TABLE countries (
  id          TEXT PRIMARY KEY,
  alpha2      TEXT NOT NULL UNIQUE,
  name        TEXT NOT NULL,
  demonym     TEXT
);

CREATE TABLE drivers (
  id                     TEXT PRIMARY KEY,
  first_name             TEXT NOT NULL,
  last_name              TEXT NOT NULL,
  full_name              TEXT NOT NULL,
  abbreviation           TEXT,
  permanent_number       INTEGER,
  date_of_birth          TEXT,
  date_of_death          TEXT,
  place_of_birth         TEXT,
  nationality_country_id TEXT NOT NULL REFERENCES countries(id)
);
CREATE INDEX idx_drivers_last_name ON drivers(last_name COLLATE NOCASE);

CREATE TABLE constructors (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  full_name   TEXT NOT NULL,
  country_id  TEXT NOT NULL REFERENCES countries(id),
  color_hex   TEXT
);

CREATE TABLE constructor_lineage (
  constructor_id TEXT NOT NULL REFERENCES constructors(id),
  successor_id   TEXT NOT NULL REFERENCES constructors(id),
  PRIMARY KEY (constructor_id, successor_id),
  CHECK (constructor_id <> successor_id)
);

CREATE TABLE circuits (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  full_name   TEXT NOT NULL,
  type        TEXT NOT NULL CHECK (type IN ('RACE','ROAD','STREET')),
  place_name  TEXT NOT NULL,
  country_id  TEXT NOT NULL REFERENCES countries(id),
  latitude    REAL,
  longitude   REAL
);

CREATE TABLE circuit_layouts (
  id          TEXT PRIMARY KEY,
  circuit_id  TEXT NOT NULL REFERENCES circuits(id),
  label       TEXT,
  length_km   REAL,
  turns       INTEGER,
  svg_path    TEXT,
  view_box    TEXT
);
CREATE INDEX idx_layouts_circuit ON circuit_layouts(circuit_id);

CREATE TABLE seasons (
  year        INTEGER PRIMARY KEY,
  is_complete INTEGER NOT NULL DEFAULT 0 CHECK (is_complete IN (0,1))
);

CREATE TABLE races (
  id                INTEGER PRIMARY KEY,
  season_year       INTEGER NOT NULL REFERENCES seasons(year),
  round             INTEGER NOT NULL,
  grand_prix_name   TEXT NOT NULL,
  official_name     TEXT,
  circuit_id        TEXT NOT NULL REFERENCES circuits(id),
  layout_id         TEXT REFERENCES circuit_layouts(id),
  date              TEXT NOT NULL,
  laps              INTEGER,
  course_length_km  REAL,
  distance_km       REAL,
  has_sprint        INTEGER NOT NULL DEFAULT 0 CHECK (has_sprint IN (0,1)),
  status            TEXT NOT NULL DEFAULT 'scheduled'
                    CHECK (status IN ('scheduled','completed','cancelled')),
  UNIQUE (season_year, round)
);
CREATE INDEX idx_races_circuit ON races(circuit_id);
CREATE INDEX idx_races_date    ON races(date);

CREATE TABLE race_sessions (
  race_id        INTEGER NOT NULL REFERENCES races(id) ON DELETE CASCADE,
  type           TEXT NOT NULL CHECK (type IN
                 ('FP1','FP2','FP3','SPRINT_QUALIFYING','SPRINT','QUALIFYING','RACE')),
  starts_at_utc  TEXT NOT NULL,
  PRIMARY KEY (race_id, type)
);

CREATE TABLE results (
  id                  INTEGER PRIMARY KEY,
  race_id             INTEGER NOT NULL REFERENCES races(id) ON DELETE CASCADE,
  driver_id           TEXT NOT NULL REFERENCES drivers(id),
  constructor_id      TEXT NOT NULL REFERENCES constructors(id),
  car_number          INTEGER,
  grid                INTEGER,
  position            INTEGER,
  position_text       TEXT NOT NULL,
  position_order      INTEGER NOT NULL,
  status              TEXT NOT NULL CHECK (status IN
                      ('FINISHED','DNF','DNS','DSQ','NC','EX')),
  reason_retired      TEXT,
  points              REAL NOT NULL DEFAULT 0,
  laps                INTEGER,
  time_ms             INTEGER,
  time_text           TEXT,
  fastest_lap_rank    INTEGER,
  fastest_lap_ms      INTEGER,
  fastest_lap_number  INTEGER,
  shared_car          INTEGER NOT NULL DEFAULT 0 CHECK (shared_car IN (0,1)),
  UNIQUE (race_id, position_order)
);
CREATE INDEX idx_results_driver      ON results(driver_id, race_id);
CREATE INDEX idx_results_constructor ON results(constructor_id, race_id);
CREATE INDEX idx_results_wins        ON results(driver_id) WHERE position = 1;

CREATE TABLE qualifying_results (
  id             INTEGER PRIMARY KEY,
  race_id        INTEGER NOT NULL REFERENCES races(id) ON DELETE CASCADE,
  driver_id      TEXT NOT NULL REFERENCES drivers(id),
  constructor_id TEXT NOT NULL REFERENCES constructors(id),
  car_number     INTEGER,
  position       INTEGER,
  position_text  TEXT NOT NULL,
  q1_ms          INTEGER,
  q2_ms          INTEGER,
  q3_ms          INTEGER,
  best_ms        INTEGER,
  UNIQUE (race_id, driver_id)
);
CREATE INDEX idx_quali_driver ON qualifying_results(driver_id, race_id);

CREATE TABLE sprint_results (
  id             INTEGER PRIMARY KEY,
  race_id        INTEGER NOT NULL REFERENCES races(id) ON DELETE CASCADE,
  driver_id      TEXT NOT NULL REFERENCES drivers(id),
  constructor_id TEXT NOT NULL REFERENCES constructors(id),
  grid           INTEGER,
  position       INTEGER,
  position_text  TEXT NOT NULL,
  position_order INTEGER NOT NULL,
  status         TEXT NOT NULL CHECK (status IN ('FINISHED','DNF','DNS','DSQ','NC','EX')),
  points         REAL NOT NULL DEFAULT 0,
  laps           INTEGER,
  time_ms        INTEGER,
  time_text      TEXT,
  UNIQUE (race_id, position_order)
);
CREATE INDEX idx_sprint_driver ON sprint_results(driver_id, race_id);

CREATE TABLE driver_standings (
  race_id        INTEGER NOT NULL REFERENCES races(id) ON DELETE CASCADE,
  driver_id      TEXT NOT NULL REFERENCES drivers(id),
  position       INTEGER,
  position_text  TEXT NOT NULL,
  points         REAL NOT NULL,
  PRIMARY KEY (race_id, driver_id)
);
CREATE INDEX idx_dstand_driver ON driver_standings(driver_id);

CREATE TABLE constructor_standings (
  race_id        INTEGER NOT NULL REFERENCES races(id) ON DELETE CASCADE,
  constructor_id TEXT NOT NULL REFERENCES constructors(id),
  position       INTEGER,
  position_text  TEXT NOT NULL,
  points         REAL NOT NULL,
  PRIMARY KEY (race_id, constructor_id)
);
CREATE INDEX idx_cstand_constructor ON constructor_standings(constructor_id);

CREATE TABLE favorites (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  driver_id      TEXT UNIQUE REFERENCES drivers(id) ON DELETE CASCADE,
  constructor_id TEXT UNIQUE REFERENCES constructors(id) ON DELETE CASCADE,
  created_at     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
  CHECK ((driver_id IS NULL) <> (constructor_id IS NULL))
);

CREATE TABLE external_ids (
  entity_type  TEXT NOT NULL CHECK (entity_type IN ('driver','constructor','circuit')),
  local_id     TEXT NOT NULL,
  source       TEXT NOT NULL,
  external_id  TEXT NOT NULL,
  PRIMARY KEY (entity_type, source, external_id)
);

CREATE TABLE sync_log (
  id           INTEGER PRIMARY KEY,
  source       TEXT NOT NULL,
  resource     TEXT NOT NULL,
  status       TEXT NOT NULL CHECK (status IN ('success','error')),
  http_status  INTEGER,
  row_count    INTEGER,
  message      TEXT,
  fetched_at   TEXT NOT NULL
);
CREATE INDEX idx_sync_log_fetched ON sync_log(fetched_at);

CREATE TABLE app_meta (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
`,
};
