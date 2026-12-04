# Regression checklist

Run this on a real iPhone (a development build, see [DEVELOPMENT.md](DEVELOPMENT.md)) before closing
each milestone, after `npm run verify` passes. Every existing feature must still work. Note the
milestone, date, device and iOS version in the pull request, with any item that failed.

Milestones add their own items to the end of this list.

## Build and launch

1. `npm run config:local` shows `"bundleIdentifier": "com.sefeturan.paddock.local"`.
2. The app installs from `npm run ios:device` and appears on the home screen as **Paddock Local** with
   the Paddock icon (white P, red line, dark background).
3. It opens without a red error screen or a crash, in dark mode on a dark-mode phone and light mode on
   a light-mode phone (with Settings → Theme on *System*).
4. With the phone in Turkish, the interface is in Turkish (with Settings → Language on *System*).

## Navigation

5. Every tab opens: Home, Calendar, Standings, Drivers, History, Explore.
6. From Home, tap the next race, a podium driver, and each *See all* link; Back returns each time.
7. Explore → Settings opens and closes.

## Data and shared state

8. Home shows the next Grand Prix with a running countdown and the weekend schedule.
9. Pick 2008 on Calendar, then open Standings and Drivers: both show 2008.
10. Calendar filters All / Upcoming / Completed change the list; tapping a race expands its sessions.
11. A 2026 sprint weekend shows a Sprint tab on Race Details; a 2000 race shows one qualifying time per
    driver; a driver who retired shows a DNF badge.
12. Standings switches between Drivers and Constructors for any season; tapping a driver opens the
    profile for that season.
13. Drivers search finds `ham`, `ferrari`, and both `räikkönen` and `raikkonen`.
14. History scrolls back to 1990, loading more seasons as you scroll; tapping a season opens it.
15. Pull to refresh works on Home.

## Settings and persistence

16. Switch Theme to Light and Language to Türkçe, force-quit the app and reopen it: both are kept.
17. Set the time zone to UTC: session times on Home and Calendar change. Set it back to Device.
18. Settings → *Data & storage* shows schema version 1, foreign keys enabled, 18 tables, and recent
    API requests.

## Errors and offline

19. Turn on Airplane Mode, then open a season you have not opened before: an error card with
    *Try again* appears (not a crash), and Settings lists the failed requests in red.
20. Turn Airplane Mode off and tap *Try again*: the data loads.
21. Without restarting the app, seasons you opened earlier still show while offline (they are cached
    in memory while the app runs; offline storage across restarts comes with M1).

## Added in M0

22. The app name, icon and bundle ID match the local variant (items 1 and 2).
23. Without any `EXPO_PUBLIC_FEATURE_FLAGS`, the app looks and behaves exactly as before M0: no new
    tabs, buttons or screens.
24. After seven days the free-account build stops opening; `npm run ios:device` renews it and the
    settings from item 16 are still there.
