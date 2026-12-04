# Paddock

[![CI](https://github.com/sefeturan/paddock_mobileapp/actions/workflows/ci.yml/badge.svg)](https://github.com/sefeturan/paddock_mobileapp/actions/workflows/ci.yml)

A Formula 1 statistics and history app for iPhone, built with React Native, Expo and TypeScript.
Started as a university Mobile Application Development final project; now being developed towards a
public App Store release.

**Current state: M0 — Engineering foundation.** Six working tabs with real Formula 1 data,
race / driver / season detail screens, a dark F1-inspired design system, an English and Turkish UI,
an SQLite database with migrations, Zustand for app state and TanStack Query for data. M0 adds
automated checks (TypeScript, ESLint, Prettier, Jest, secret scanning) in GitHub Actions, build
variants, feature flags and local development builds. Day-to-day workflow:
[docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

---

## Requirements

| Tool | Version |
| --- | --- |
| macOS with **Xcode** (from the App Store) | Latest; open it once and install the iOS Simulator under *Xcode → Settings → Components* |
| **Node.js** | 22 LTS or newer |
| **npm** | Comes with Node |
| Watchman (optional, faster reloads) | `brew install watchman` |

A free Apple ID is enough to run Paddock on your own iPhone. No paid Apple Developer account,
Expo plan or other paid service is needed for local development.

## Install and run

```bash
# 1. Install the exact dependency versions from package-lock.json
npm ci

# 2. Run every check (types, lint, formatting, tests, secrets)
npm run verify

# 3. Generate the native iOS project for the local variant, then build and run it
npm run prebuild:local
npm run ios:sim           # iOS Simulator
npm run ios:device        # your iPhone, signed with a free Apple ID (see docs/DEVELOPMENT.md)
```

The first build takes several minutes. After that, start Metro with `npm run start:dev-client` and
JavaScript changes reload instantly. Press `r` in the terminal to reload, `j` for the debugger.
For a quick look without a native build, `npm run start:go` still opens Paddock in **Expo Go**.

The local build is called **Paddock Local** (bundle ID `com.sefeturan.paddock.local`). See
[docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) for build variants, feature flags, signing on a device,
and when to run `prebuild --clean`.

If Metro serves an old bundle after pulling changes: `npx expo start --dev-client --clear`.

## What works today

| Screen | Route | What you can do |
| --- | --- | --- |
| Home | `/` | Next Grand Prix with a live countdown and weekend schedule in your time zone; latest podium; top 5 drivers and constructors; next 3 races; last 3 winners; pull to refresh |
| Calendar | `/calendar` | Pick any season 1990–2026; filter All / Upcoming / Completed; races grouped by month; status badges; expand session times; winners on completed races |
| Standings | `/standings` | Drivers / Constructors; any season; tap a driver for the profile |
| Drivers | `/drivers` | Any season; search by name, code, nationality or team; avatars in team colours |
| History | `/history` | Every season since 1990 with its champion (or current leader), loaded as you scroll |
| Explore | `/explore` | Season archive and Settings; tools planned for Phases 4–5 are shown locked, with their phase |
| Race Details | `/races/2026-22` | Race, Qualifying, Sprint (sprint weekends only) and Schedule tabs; DNF / DNS / DSQ badges; fastest lap |
| Driver Profile | `/drivers/max_verstappen?season=2026` | Bio and age; championship position; season stats; every race result of the chosen season |
| Season | `/seasons/2008` | Champions, races and winners, driver and constructor standings |
| Settings | `/settings` | Theme (system / dark / light), language (system / English / Türkçe), time zone (device / UTC), database info, API request log |

The **season** you pick on Calendar, Standings or Drivers is shared between the three tabs (Zustand).
**Settings** persist across restarts (Zustand + expo-sqlite key-value store).

## Project structure

```text
app/                      Expo Router routes — thin files that render a feature screen
  _layout.tsx             Providers: SafeArea, TanStack Query, SQLite (runs migrations), Theme
  (tabs)/_layout.tsx      The six tabs, drawn by the custom TabBar
  (tabs)/*.tsx            Home, Calendar, Standings, Drivers, History, Explore
  races/[id].tsx          Race Details     drivers/[id].tsx   Driver Profile
  seasons/[year].tsx      Season           settings.tsx       Settings
src/
  config/                 Feature flags (featureFlagNames.ts, featureFlags.ts)
  components/             Design-system components (AppText, Card, Badge, SegmentedControl, SeasonPicker,
                          QueryBoundary, tables, TabBar, ...)
  features/<feature>/     Screens and feature-specific components
  database/               DbAdapter, migrations (001 = full 18-table schema), repositories
  services/jolpica/       HTTP client (rate limit, timeout, retry, pagination), raw types, mappers, endpoints
  hooks/                  TanStack Query hooks (useF1Queries), useNow, useRefresh
  stores/                 Zustand: settingsStore (persisted), seasonStore
  i18n/                   en.ts, tr.ts (same keys, checked by TypeScript), useT, useDateContext
  theme/                  Tokens (colours, spacing, radii, type scale), ThemeProvider, makeStyles
  types/domain.ts         App-wide data types, independent of the API
  utils/                  Dates and time zones, session status, formatting, race ids, error messages
tests/                    Tests outside src/ (app config) and test helpers
docs/                     DEVELOPMENT.md, REGRESSION_CHECKLIST.md
app.config.ts             Expo config: build variants, bundle IDs, feature flags
eas.json                  EAS build profiles (configuration only for now)
```

## Architecture in one paragraph

Screens never call the network or the database directly. They call **hooks** (`useSchedule`,
`useDriverStandings`, …) built on **TanStack Query**, which handles caching, loading and error states
and refetching when the app returns to the foreground. In Phase 2 those hooks call the
**Jolpica-F1 API** through `services/jolpica`, which paces requests to 2 per second, times out after
10 s, retries network/429/5xx errors with exponential backoff, merges paginated results and converts raw
JSON into the domain types in `types/domain.ts`. Every request is logged to the **SQLite** `sync_log`
table (visible in Settings). In Phase 3 the same hooks switch to local SQLite repositories filled from a
bundled F1DB seed, so the screens do not change.

## Database

- File: `paddock.db`, opened by `SQLiteProvider` in `app/_layout.tsx`.
- `src/database/migrate.ts` applies migrations in order inside transactions, tracked with
  `PRAGMA user_version`, and turns on `PRAGMA foreign_keys` (off by default in SQLite).
- Migration 001 creates all 18 tables of the approved schema (drivers, constructors, circuits, races,
  results, qualifying, sprint, standings, favourites, …). In Phase 2 the app writes to `sync_log` and
  `app_meta`; the reference tables are filled by the Phase 3 seed.
- Settings → *Data & storage* shows the schema version, the table and row counts, and the last requests.

## How to test

Automated: `npm run verify` (also run by GitHub Actions on every pull request).
Manual, on an iPhone before each milestone: [docs/REGRESSION_CHECKLIST.md](docs/REGRESSION_CHECKLIST.md).
The short version:

1. **Navigation:** open every tab; from Home tap the next race, a podium driver and *See all*.
2. **Shared state:** pick 2008 on Calendar, then open Standings and Drivers; both show 2008.
3. **Detail screens:** Calendar → a 2026 sprint weekend shows a Sprint tab; a 2000 race shows a single
   qualifying time per driver; a driver with a retirement shows a DNF badge.
4. **Search:** on Drivers, type `ham`, `ferrari` or `räikkönen` / `raikkonen`.
5. **Settings persistence:** switch to Light and Türkçe, force-quit the app, reopen — both are kept.
6. **Time zone:** set UTC in Settings; session times on Home and Calendar change.
7. **Error state:** turn off Wi-Fi on the Mac, then open a season you have not visited yet: an error card
   with *Try again* appears, and Settings lists the failed requests in red. Turn Wi-Fi back on and tap
   *Try again*.
8. **Database:** Settings → *Data & storage* shows *Version 1*, foreign keys *Enabled*, 18 tables.

## Data sources and licences

- Race data: [Jolpica-F1 API](https://github.com/jolpica/jolpica-f1) (Ergast-compatible), data licensed
  **CC BY-NC-SA 4.0**, non-commercial use only.
- Historical database from Phase 3: [F1DB](https://github.com/f1db/f1db), **CC BY 4.0**.
- Team colours are Paddock's own palette. No official logos, photos or fonts are used.

Paddock is an unofficial, non-commercial project and is not affiliated with Formula 1 or the FIA.

## Roadmap

| Milestone | Status |
| --- | --- |
| Phase 1–2. Planning and project foundation | Done |
| M0. Engineering foundation (checks, CI, variants, feature flags, dev builds) | **In progress** |
| M1. Historical data 1990–2026, offline storage | Planned |
| M2. Accounts (email and Sign in with Apple), privacy policy and terms | Planned |
| M3–M8. Community, predictions, games, progression, server-side data, App Store release | Planned |

## Security

See [SECURITY.md](SECURITY.md). No secret is ever stored in the app or in git; `npm run check:secrets`
enforces this in CI.
