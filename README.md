# Paddock

A Formula 1 statistics and history app for iPhone, built with React Native, Expo and TypeScript.
University Mobile Application Development final project.

**Current state: Phase 2 — Project Foundation.** Six working tabs with real Formula 1 data,
race / driver / season detail screens, a dark F1-inspired design system, an English and Turkish UI,
an SQLite database with migrations, Zustand for app state and TanStack Query for data.

---

## Requirements

| Tool | Version |
| --- | --- |
| macOS with **Xcode** (from the App Store) | Latest; open it once and install the iOS Simulator under *Xcode → Settings → Components* |
| **Node.js** | 22 LTS or newer |
| **npm** | Comes with Node |
| Watchman (optional, faster reloads) | `brew install watchman` |

No Apple developer account or native build is needed: the app runs inside **Expo Go**, which the
Expo CLI installs on the simulator automatically.

## Install and run on the iOS Simulator

```bash
cd paddock

# 1. Install dependencies (versions pinned to Expo SDK 58)
npm install

# 2. Let Expo verify every native package matches SDK 58 (fixes any mismatch)
npx expo install --check

# 3. Type-check the project (optional, should print nothing)
npm run typecheck

# 4. Start Metro and open the iOS Simulator
npx expo start --ios
```

The first launch downloads Expo Go into the simulator, then opens Paddock.
In the terminal, press `i` to reopen the simulator, `r` to reload, `j` for the debugger.
To run on your own iPhone instead, install **Expo Go** from the App Store and scan the QR code shown
by `npx expo start`.

If Metro serves an old bundle after pulling changes: `npx expo start --ios --clear`.

## What works in Phase 2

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

## How to test Phase 2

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

Paddock is an unofficial, non-commercial student project and is not affiliated with Formula 1 or the FIA.

## Roadmap

| Phase | Status |
| --- | --- |
| 1. Planning and architecture | Done |
| 2. Project foundation | **This version** |
| 3. Database and historical data (F1DB seed, offline mode, sync) | Next |
| 4. Core features (circuits with SVG maps, constructor profiles, full race pages) | Planned |
| 5. Head-to-Head, Records, Favourites | Planned |
| 6. Testing and submission documents | Planned |
