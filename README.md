# Rethink UI prototype

A React and TypeScript simulation of Android Rethink. [Start here for agent instructions](AGENTS.md) · [Current handoff](CHECKLIST.md) · [Scope and acceptance](CHARTER.md)

## v1.6 navigation preview · v1.5 Home

The [GitHub Pages preview](https://wenli767.github.io/rethink-ui-prototype/) also has an Android fullscreen web-app manifest. On Chrome for Android, open the site in Chrome (not an in-app browser), choose **⋮ → Add to Home screen → Install**, then launch **Rethink** from the home screen or app drawer to hide browser controls. A normal link opened from a chat still displays the browser bar; some Brave Android versions create an ordinary shortcut instead of an installed web app. This is a website preview, not a native Android package.

[Open the live GitHub Pages preview](https://wenli767.github.io/rethink-ui-prototype/) · [Committed standalone HTML](rethink-standalone.html) · [Original v0.1.0](https://github.com/wenli767/rethink-ui-prototype/releases/tag/v0.1.0) · [Redesign plan](UI_UX_REDESIGN_PLAN.md)

Home starts with blocked apps from the last hour. Switch decisions and categories with the joined controls. Apps and Domain count distinct apps and hosts. Network counts connections and DNS counts queries. These categories overlap. Tap an app for its settings or an event for its details. Only app rows offer temporary allow and block actions. They affect future simulated lookups and can be undone. Other rows open the relevant event to avoid changing an entire app by accident.

Swipe horizontally, tap the yellow pager or use left and right arrows within the activity panel. The graph compares both decisions over 10 minutes, one hour, one day or one week. It uses available fixture history, which may cover only part of a range. Each point counts one time bucket. The totals deduplicate apps and domains across the whole window. Tap the chart for the original 24-hour details. Tap a selected list category again for the associated detail screen, including Recently Blocked for blocked apps and domains.

## Run and test

Open the synced project in [AI Studio Build](https://aistudio.google.com/apps) or use Node 22 at the project root. Run `npm ci` to install locked dependencies and `npm run dev` to start Vite on port 3000. Use `npm run lint` for type checking and `npm run build` to generate [the standalone HTML](rethink-standalone.html).

Start at 390 × 780, English, dark theme. Fresh sessions use the populated `running` Home. For the protected Android Home comparison select `capturedHome`. Open simulation controls with **Ctrl+Shift+D**, **Alt+D** in the focused preview, or a one-second hold on Home uptime. Reset returns to `running`. Keep demo controls off the visible app surface.

Use the [fixtures](reference/scenarios.json), [simulation rules](reference/simulation.md) and [screen map](reference/screens.md) for behavior checks. The [verification guide](verification/README.md) covers offline checks and the archived baseline. Commit the rebuilt HTML together with its source. [GitHub Actions](.github/workflows/ui-fidelity.yml) checks that a clean build matches that committed file, runs Chromium interaction tests, and publishes the verified file as the GitHub Pages preview. It does not commit generated files or produce screenshots. The public preview implements the v1.6 navigation plan; the internal package version remains `1.5.0` until formally approved.

## Reference authority

[Android snapshot c9320978e8](https://github.com/wenli767/rethink-app/tree/c9320978e83d1867ea1e17ab869d61eb3fdfc064) from wenli767/rethink-app, derived from celzero/rethink-app. Preserve notices and [Apache 2.0 license](reference/LICENSE). The snapshot includes Android UI sources and selected supporting files. Under reference/android/ the original paths are preserved, with .txt appended to Kotlin and XML. The Play and F-Droid RPN files are alternative implementations. Never combine channel-specific screens.
