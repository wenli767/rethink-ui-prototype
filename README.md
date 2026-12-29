# Rethink UI prototype

A React and TypeScript simulation of Android Rethink. [Start here for agent instructions](AGENTS.md) · [Current handoff](CHECKLIST.md) · [Scope and acceptance](CHARTER.md)

## v1.6 navigation preview · v1.5 Home

The [GitHub Pages preview](https://wenli767.github.io/rethink-ui-prototype/) has an Android standalone web-app manifest. Installed mode requests a dedicated app window without browser controls, not immersive fullscreen; the real Android status and navigation bars remain OS-controlled. On Chrome for Android, open the site in Chrome (not an in-app browser), choose **⋮ → Add to Home screen → Install**, then launch **Rethink** from the home screen or app drawer to hide browser controls. If an older installation still opens fullscreen, uninstall and reinstall it after the updated manifest is live. If Brave still hides the Android bars, test an install in Chrome; hold Home uptime for one second to see the actual launch mode, CSS viewport and text scale in Simulation Controls. A normal link opened from a chat still displays the browser bar; some Brave Android versions create an ordinary shortcut instead of an installed web app. This is a website preview, not a native Android package.

[Open the live GitHub Pages preview](https://wenli767.github.io/rethink-ui-prototype/) · [UI/UX redesign proposal](UI_UX_PROPOSAL.md) · [Android request investigation example](proposal/NATIVE_COMPATIBILITY.md) · [Wider design and task flows](proposal/INTERACTION_SPEC.md) · [Upstream design-feedback issue draft](UPSTREAM_ISSUE_DRAFT.md) · [Separate SSID bug draft](proposal/UPSTREAM_BUG_SSID_DRAFT.md) · [Separate RPN navigation bug draft](proposal/UPSTREAM_BUG_RPN_DRAFT.md) · [Committed standalone HTML](rethink-standalone.html) · [Original v0.1.0](https://github.com/wenli767/rethink-ui-prototype/releases/tag/v0.1.0) · [Redesign plan](UI_UX_REDESIGN_PLAN.md)

Home starts with blocked apps from the last hour. Switch decisions and categories with the joined controls. Apps and Domain count distinct apps and hosts. Network counts connections and DNS counts queries. These categories overlap. Tap an app or domain to see matching requests. App settings remain available in the app’s request list. Tap a request to inspect its reason, linked settings and temporary actions. Confirming Allow or Block applies to all simulated lookups for that app for 15 minutes. The action shows its expiry and can be reversed.

Switch list and graph by button, swipe or arrow key. Tap the selected category or graph to explore the same range. Graph details compare both decisions. Apps and domains count once per window even when they appear in multiple buckets. Partial history is labeled. The original 24-hour charts and 15-minute Recently Blocked tool have separate links in graph details and blocked app/domain details respectively.

Returning to RPN resumes the saved page. Tap RPN again to return to its root, subject to unsaved changes.

## Run and test

Use [AI Studio Build](https://aistudio.google.com/apps) for implementation and its live preview for rapid visual and interaction feedback. The owner must sync Studio changes to GitHub; Studio does not pull later GitHub commits automatically. Do not rebuild or manually commit `rethink-standalone.html`.

For independent local development, use Node 22: run `npm ci` and `npm run dev` to start Vite on port 3000. Optional local diagnostics are `npm run lint` and `npm run build`; the latter overwrites the generated standalone in the working tree and is not the delivery step. The GitHub Actions pipeline is the authoritative build and acceptance gate.

Start at 390 × 780, English, dark theme. Fresh sessions use the populated `running` Home. For the protected Android Home comparison select `capturedHome`. Open simulation controls with **Ctrl+Shift+D**, **Alt+D** in the focused preview, or a one-second hold on Home uptime. Reset returns to `running`. Keep demo controls off the visible app surface.

Use the [fixtures](reference/scenarios.json), [simulation rules](reference/simulation.md) and [screen map](reference/screens.md) for behavior checks. The [verification guide](verification/README.md) covers the authoritative CI process and optional local diagnostics. When source or test changes are synced to main, [GitHub Actions](.github/workflows/ui-fidelity.yml) installs locked dependencies, type-checks, builds a fresh standalone candidate, and runs Chromium interaction tests against that candidate. Only after success does it ensure main contains the exact tested standalone, creating a separate bot commit only if the file differs, then publish the same artifact to GitHub Pages. The bot commit does not recursively trigger the workflow; documentation-only changes do not run the build. The workflow serializes runs and aborts if build inputs advance during verification. It does not generate screenshots. The public preview implements the v1.6 navigation plan; the internal package version remains `1.5.0` until formally approved.

## Reference authority

[Android snapshot c9320978e8](https://github.com/wenli767/rethink-app/tree/c9320978e83d1867ea1e17ab869d61eb3fdfc064) from wenli767/rethink-app, derived from celzero/rethink-app. Preserve notices and [Apache 2.0 license](reference/LICENSE). The snapshot includes Android UI sources and selected supporting files. Under reference/android/ the original paths are preserved, with .txt appended to Kotlin and XML. The Play and F-Droid RPN files are alternative implementations. Never combine channel-specific screens.
