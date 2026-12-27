# Rethink UI prototype

A React and TypeScript simulation of Android Rethink. [Start here for agent instructions](AGENTS.md) · [Current handoff](CHECKLIST.md) · [Scope and acceptance](CHARTER.md)

## Run and test

Open the synced project in [AI Studio Build](https://aistudio.google.com/apps) or use Node 22 at the project root. Run `npm ci` to install locked dependencies and `npm run dev` to start Vite on port 3000. Use `npm run lint` for type checking and `npm run build` to generate [the standalone HTML](rethink-standalone.html).

Start at 390 × 780, English, dark theme. Fresh sessions use the populated `running` Home. For the protected Android Home comparison select `capturedHome`. Open simulation controls with **Ctrl+Shift+D**, **Alt+D** in the focused preview, or a one-second hold on Home uptime. Reset returns to `running`. Keep demo controls off the visible app surface.

Use the [fixtures](reference/scenarios.json), [simulation rules](reference/simulation.md) and [screen map](reference/screens.md) for behavior checks. The [verification guide](verification/README.md) covers GitHub builds, screenshot freshness and comparison.

## Reference authority

[Android snapshot c9320978e8](https://github.com/wenli767/rethink-app/tree/c9320978e83d1867ea1e17ab869d61eb3fdfc064) from wenli767/rethink-app, derived from celzero/rethink-app. Preserve notices and [Apache 2.0 license](reference/LICENSE). The snapshot includes Android UI sources and selected supporting files. Under reference/android/ the original paths are preserved, with .txt appended to Kotlin and XML. The Play and F-Droid RPN files are alternative implementations. Never combine channel-specific screens.
