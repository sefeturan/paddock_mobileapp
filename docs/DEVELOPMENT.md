# Developing Paddock

How to work on Paddock day to day: branches, checks, build variants and running the app on the iOS
Simulator or on your own iPhone with a free Apple ID.

## Branches and pull requests

- `main` is always releasable. Nobody commits to it directly.
- Each milestone gets its own branch, for example `m0/engineering-foundation`, `m1/historical-data`.
- Work reaches `main` only through a pull request. CI must pass and the owner reviews before merging.
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/):
  `feat(scope): …`, `fix: …`, `test: …`, `docs: …`, `build: …`, `ci: …`, `chore: …`, `style: …`.

## Checks

| Command                 | What it does                                                                |
| ----------------------- | --------------------------------------------------------------------------- |
| `npm run typecheck`     | TypeScript in strict mode, no output files                                  |
| `npm run lint`          | ESLint with the Expo rules                                                  |
| `npm run format:check`  | Prettier, fails if any file is not formatted (`npm run format` fixes it)    |
| `npm test`              | Jest unit and database tests                                                |
| `npm run check:secrets` | Fails if a key, certificate or `.env` file is tracked by git (see SECURITY) |
| `npm run verify`        | All five, in that order; run it before every push                           |

GitHub Actions runs the same checks on every pull request and on every push to `main`
(`.github/workflows/ci.yml`). Before closing a milestone, also go through
[REGRESSION_CHECKLIST.md](REGRESSION_CHECKLIST.md) on a real iPhone.

## Build variants

The app config is `app.config.ts`. The environment variable `APP_VARIANT` chooses the variant:

| `APP_VARIANT`         | App name        | Bundle ID                       | URL scheme        | Used for                                    |
| --------------------- | --------------- | ------------------------------- | ----------------- | ------------------------------------------- |
| `local` (the default) | Paddock Local   | `com.sefeturan.paddock.local`   | `paddock-local`   | Local Xcode builds with a free Apple ID     |
| `development`         | Paddock Dev     | `com.sefeturan.paddock.dev`     | `paddock-dev`     | EAS development builds (paid account, later) |
| `preview`             | Paddock Preview | `com.sefeturan.paddock.preview` | `paddock-preview` | TestFlight / internal testing (later)        |
| `production`          | Paddock         | `com.sefeturan.paddock`         | `paddock`         | App Store (later)                            |

Each variant has its own bundle ID, so the variants can be installed side by side and never overwrite
each other's data.

**Only use `local` with a free (Personal Team) Apple ID.** A free team claims every bundle ID it signs,
and a claimed ID cannot be used later by the paid team. `com.sefeturan.paddock` is reserved for the
paid account: `app.config.ts` refuses `APP_VARIANT=production` unless `PADDOCK_ALLOW_PRODUCTION=true`
is also set, and only the EAS `production` profile sets it.

To see what Expo will build, without building anything:

```bash
npm run config:local      # look for "bundleIdentifier": "com.sefeturan.paddock.local"
```

## Feature flags

Unfinished features stay hidden behind flags until they are ready. The known flags are `accounts`,
`community`, `communityImages`, `predictions`, `games` and `progression` (`src/config/featureFlagNames.ts`).

- Turn flags on for a non-production build with `EXPO_PUBLIC_FEATURE_FLAGS`, a comma-separated list:
  `EXPO_PUBLIC_FEATURE_FLAGS=community,games npm run ios:sim`. You can also put it in a local `.env`
  file (copy `.env.example`; `.env` is never committed).
- An unknown flag name stops the build with an error, so typos are caught.
- **Production builds ignore the variable: every flag is off.**
- In code: `useFeatureFlag('community')` in components, `isFeatureEnabled('community')` elsewhere
  (`src/config/featureFlags.ts`).

Flags are read when the app is bundled. After changing them, restart Metro (`npx expo start --clear`)
and reload the app. Flags never change native code, so they never need a prebuild.

## Running the app

There are two ways to run Paddock during development.

### Expo Go (quickest, JavaScript only)

```bash
npm run start:go          # then press i for the simulator, or scan the QR code with Expo Go
```

This still works for screens that use only the packages included in Expo Go. It cannot show the
Paddock icon or name, and it will stop working once Paddock uses native features Expo Go lacks.

### Development build (the normal way from M0)

A development build is Paddock's own app with the `expo-dev-client` developer menu. You build it once
with Xcode, then change JavaScript and see it reload instantly, just like Expo Go.

```bash
npm run prebuild:local    # writes the ios/ folder for the local variant (--clean: from scratch)
npm run ios:sim           # build and open on the iOS Simulator
npm run ios:device        # build and install on a connected iPhone
npm run start:dev-client  # later sessions: start Metro only and open the installed build
```

`ios:sim` and `ios:device` run `expo run:ios`, which builds with Xcode on your Mac. No EAS cloud
builds and no paid services are used. The first build takes several minutes; later builds are faster.

`ios/` and `android/` are generated from `app.config.ts` and are not committed (Continuous Native
Generation). Never edit them by hand: change `app.config.ts` or a config plugin and prebuild again.

### When `prebuild --clean` is needed

`expo run:ios` only generates `ios/` when the folder does not exist yet. If it exists, the build uses
it as it is, even if `app.config.ts` has changed since. So run `npm run prebuild:local` (it uses
`--clean`, which deletes and recreates `ios/`) before building whenever:

- you build for the first time after pulling a branch that changed `app.config.ts` (name, bundle ID,
  scheme, icon, version, plugins);
- you add, remove or upgrade a package with native code (for example `npx expo install expo-dev-client`),
  or upgrade the Expo SDK;
- `ios/` was generated for a different `APP_VARIANT` (its Xcode project is even named differently:
  `PaddockLocal.xcodeproj` versus `PaddockDev.xcodeproj`);
- a native build fails in a way that makes no sense; regenerating is cheap.

It is **not** needed for JavaScript or TypeScript changes, translations, or feature flags: Metro
reloads those.

### First build on your own iPhone with a free Apple ID

1. **Xcode → Settings → Accounts:** add your Apple ID. It appears as *Your Name (Personal Team)*.
2. **iPhone:** connect it with a cable, unlock it and tap *Trust This Computer*.
3. **iPhone → Settings → Privacy & Security → Developer Mode:** turn it on and restart the phone.
   (The option appears after the phone has been connected to Xcode once.)
4. Run `npm run prebuild:local`, then `npm run ios:device` and pick your iPhone.
5. If the build stops with a signing error, open `ios/PaddockLocal.xcworkspace` in Xcode, select the
   **PaddockLocal** target → **Signing & Capabilities**, tick *Automatically manage signing* and choose
   your Personal Team. Close Xcode and run `npm run ios:device` again. Do not change the bundle ID there.
6. The first launch may say *Untrusted Developer*: **iPhone → Settings → General → VPN & Device
   Management** → your Apple ID → *Trust*.

Limits of a free Apple ID:

- The app stops opening **7 days** after it was installed. Run `npm run ios:device` again to renew it;
  your data in the app is kept.
- Only a few apps signed this way can be installed at once, and only a few new bundle IDs per week.
- Sign in with Apple, push notifications, TestFlight and the App Store need the paid Apple Developer
  Program. Those are planned for later milestones and will be discussed before any payment.

## Secrets

No secret may ever be in the app or in git. See [SECURITY.md](../SECURITY.md). Anything prefixed
`EXPO_PUBLIC_` is bundled into the app and readable by anyone who downloads it, so only public values
(feature flags, later the Supabase URL and publishable key) may use that prefix.
