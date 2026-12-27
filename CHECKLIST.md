# Rethink UI · current handoff

**Next — Owner.** Review the [live v1.6 GitHub Pages preview](https://wenli767.github.io/rethink-ui-prototype/) for visual/design acceptance. The standalone is published and automatically refreshed after verified HTML changes to `main`. Keep the internal version at `1.5.0`; creating a formal release or bumping the version still requires owner approval.

## v1.6 · Navigation · Verified; pending owner acceptance

**Android fullscreen browser launch (2026-12-27).** The live GitHub Pages preview now serves a web-app manifest (`display: fullscreen`) with app icon, allowing supported Android browsers to install and launch the site without browser chrome. [Workflow run #18](https://github.com/wenli767/rethink-ui-prototype/actions/runs/52139512166) passed HTML integrity, Chromium interaction tests, and Pages publishing; [Pages deployment](https://github.com/wenli767/rethink-ui-prototype/actions/runs/52139661791) succeeded. Open the site directly in Chrome and choose **Add to Home screen → Install**, then launch the installed icon; links opened from chat/custom tabs will still show browser chrome. Brave Android may install an ordinary shortcut. The actual Chrome installation experience on the owner's handset is not yet device-verified. No app layout changes or version bump.


**GitHub Pages publication verified, 2026-12-27.** [Initial Pages deployment](https://github.com/wenli767/rethink-ui-prototype/actions/runs/52137386319) and [automatic Pages rebuild](https://github.com/wenli767/rethink-ui-prototype/actions/runs/52137978615) both succeeded. The [gated main workflow](https://github.com/wenli767/rethink-ui-prototype/actions/runs/52137795145) passed clean-build/Chromium verification, synchronized the verified standalone to the `gh-pages` publishing branch, and requested the Pages build successfully. Verified `gh-pages/index.html` has blob `438d140641c3a5b59c7da0fbeebbf2d7afffc82c`, identical to `main/rethink-standalone.html`. The GitHub Pages deployment log reports the live URL `https://wenli767.github.io/rethink-ui-prototype/`. This is a public interactive preview, not a formal release. No screenshots or generated files were committed to `main`.

**GitHub Actions verified, 2026-12-27.** [UI fidelity run #14](https://github.com/wenli767/rethink-ui-prototype/actions/runs/52089237789) on source/test commit [`a4d6fbf`](https://github.com/wenli767/rethink-ui-prototype/commit/a4d6fbf43b5b7c031ec29c62b7721eea40a0dc86) **passed all steps**:
- `npm ci`, `npm run lint`, and `npm run build` passed using Node 22. The rebuilt HTML matched the committed `rethink-standalone.html` byte-for-byte (`STANDALONE_MATCH=true`, blob `438d140641c3a5b59c7da0fbeebbf2d7afffc82c`).
- Playwright/Chromium executed `node tests/fidelity.cjs` on the **committed HTML**. All assertions passed: Home/Pause, five-tab navigation and Back paths, DNS/firewall/proxy/automation, local and remote blocklist editing, WireGuard, RPN server/location/SSID controls, logs and scoped filters, backup/restore, theme scrims, gestures, focus return, graph ranges and responsive widths 320–800 px.
- The N-1 dirty-draft active-tab reset regression, N-2 allowed/blocked decision-preserving drill-down, and N-3 accurate interval selection plus exclusion of opposite-decision events **all passed**.
- V-1 clean-build mismatch was resolved by using production React; V-2 parked-screen selector and V-3 outdated return-path/confirmation tests were corrected in `tests/fidelity.cjs`. No application source was changed during this verification round. The [test-only workflow](.github/workflows/ui-fidelity.yml) runs automatically for relevant code changes and on manual dispatch; it does not build on Markdown-only edits, create screenshots, commit files, or publish releases.

**Implemented navigation scope (steps 0–4 and F-1–F-4).**
- Persistent five-destination bottom navigation, independent per-tab history, visible Back controls on child screens, and a live Home pause banner. Inactive views remain mounted so returning to a tab preserves context.
- Twelve approved full-page conversions: `firewallAssist`, `activityDetails`, `logInterval`, `connTracker`, `rulesImport`, `orbot`, `orbotIncludeApps`, `backupRestore`, `rpnServerSettings`, `rpnRecovery`, `rpnStats`, and `rpnSsids`. Short selections use the remaining sheets with a single dimmed scrim and Close control.
- F-1 import scope and validation; F-2 parked-draft stale-data conflict handling; F-3 event/host/time/filter context retained through scoped logs; F-4 activation/restore navigation cleanup. N-1 and N-2 fixes are included.

**Limits.** This is an offline UI simulation, not a native Android validation or formal software release. The guarded-parent-with-child case has no direct user-facing test path, though the navigation reset code was inspected for pre-confirmation stack mutation; the guarded-top interactions passed. Final visual/UX acceptance remains the owner's decision. No screenshots were generated. Version stays `1.5.0`.

## v1.5 · Home activity

Home now groups DNS with Apps and firewall rules with proxy health. It opens on a one-hour blocked list. Switch categories, inspect entries, try a temporary app action and swipe to compare the two series. The original charts remain available by tapping the graph. See the [redesign plan](UI_UX_REDESIGN_PLAN.md) for the independent fork and upstream proposal.

**Verified locally.** Type checking, production build and the standalone Chromium checks passed on HTML blob `e149c38a600aa7b6e7a9f364607b7bc0853859fb`. Tested list counts, graph totals, four ranges, touch and keyboard paging, temporary decisions, undo, expiry, details and return paths, three themes, empty history and logging off. Checked horizontal fit and graph alignment from 320 to 800 CSS pixels. No screenshots generated.

**Limits.** This is a simulation. Available event history can be shorter than a week. Native feasibility, owner approval and comparative usability results are pending. The historical V9 review applies only to v0.1.0. Standalone generation is now local.

## Accepted baseline · v0.1.0

The owner approved the V9 recreation with the minor differences below. Compare future design changes with [the accepted UI](https://github.com/wenli767/rethink-ui-prototype/tree/screenshots-v9/verification/captures). Keep the release and capture tags fixed.

**Build and visual review.** [Run 52069199697](https://github.com/wenli767/rethink-ui-prototype/actions/runs/52069199697) built [33b3498](https://github.com/wenli767/rethink-ui-prototype/commit/33b3498a596cd00bec00d69b0455fd19e169050f) and published [screenshots-v9](https://github.com/wenli767/rethink-ui-prototype/commit/2d61ea96f45d73a151e63c7df79ac55c1d78a7b0). The [V9 review](https://github.com/wenli767/rethink-ui-prototype/blob/f452dcf12cc89a7622ac18d51c6d0058046f0d7e/CHECKLIST.md) found all 26 primary screens substantially similar in the visible overlap. All 26 image pairs and five supplemental captures are present. The standalone HTML matches the manifest blob `0becc68c6b325cecfd8fb5af15a35cac255abde4`.

**Interaction checks.** The assertions in `tests/fidelity.cjs` passed at 390 × 780 in Chromium using a local HTTP server for the committed standalone HTML at `f452dcf`. Only the server and browser launch setup changed for this run. Coverage included navigation and return paths, protection and permissions, app and firewall controls, DNS and proxy settings, RPN, logs, Stats, backup and restore, and temporary rule expiry.

## Accepted visual limits

- Some app artwork in Apps, Blocked Apps/Domains and Network Logs remains generic rather than exact Android artwork. This is a minor fidelity difference; the primary row structures and information hierarchy match.
- The unknown-source rule icon in `firewall-universal` still differs from Android's unknown-app symbol.
- `rpn-tab.png` captures the root RPN tab separately from the full-screen Home-card dashboard. There is no exact Android screenshot of this root-tab variant, so it has no direct one-to-one reference comparison. The shared dashboard content is broadly consistent with `rpn-dashboard.webp`.
- `configure`, `dns` and `rpn-location` are scrolling captures; only the visible overlapping portions are evidenced.
- The last two countries in Stats appear in reverse order because their fictional counts are tied.

[Handoff rules](AGENTS.md) · [Verification guide](verification/README.md)
