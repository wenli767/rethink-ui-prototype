# Rethink UI · current handoff

**Next — Reviewer (GPT-6).** Run `tests/fidelity.cjs` and interactive checks against the rebuilt `rethink-standalone.html` (blob `c734d1dea221f676c7a61facafbbc6214fe0ffd3`) in Chromium, covering steps 1–4, persistent tabs, visible child Back headers, independent Pause countdown, the nine remaining sheets and F-1 through F-4. Return any defects as **Needs implementation** or hand the milestone to the owner for review and version bump.

## v1.6 · Navigation · Pending review

**Implemented (steps 1–4 + F-1–F-4).** Kept the verified Step 0 shared sheet fixes (`useModalLayer`, `BottomSheet`, `ModalDialog`, single scrim) and preserved the v1.5 dashboard design, five roots and version label (`1.5.0`).
- **Tab histories, persistent shell & visible headers:** Replaced the single route stack with per-tab `tabStacks` and `visitedTabs` (`entry-${seq}` IDs, `EntryIdContext`, `useDraftGuard`). Inactive views stay mounted with `className="hidden"` (preserving `[inert]` sheet checks). `<BottomNav>` stays persistent in flow outside `<main>`, hidden only on `welcome`, with safe-area padding and 48 px minimum targets. Replaced `sr-only` Back buttons with visible 48×48 RTL-mirrored Back buttons on child screens, including `AppListScreen`, `NetworkLogsScreen`, `DnsDetailScreen`, `BlocklistsScreen`, `RpnManagePurchaseScreen`, `RpnConfigDetailScreen`, `ServerSelectionScreen` (when pushed), `RethinkPlusScreen` (when pushed) and `PauseScreen`. Added a live Pause banner (countdown, Reopen, Resume) on Home while paused.
- **Full-page conversions (12 new routes):** `firewallAssist`, `activityDetails`, `logInterval`, `connTracker`, `rulesImport`, `orbot`, `orbotIncludeApps`, `backupRestore`, `rpnServerSettings`, `rpnRecovery`, `rpnStats` and `rpnSsids`. Pruned global overlays to `homeModeSheet`, `dnsRecordTypesSheet`, `statsFilterSheet`, `autoExcludeCountriesSheet`, `bugReportFilesSheet` and `dialog` (plus local Apps Filter & Sort, DNS for bypass, Proxy forwarder and Language sheets). Fixed `RpnStatsScreen` to filter `minutesAgo <= 1440` to match its 24h labels.
- **Safeguards (F-1–F-4):** F-1 locks `CustomRulesScreen` and `RulesImportScreen` scopes, detects duplicates and validates IPv4 octets. F-2 tracks `dataEpoch` and base signatures on parked drafts/staged sheets (`BlocklistsScreen`, `DnsRecordTypesSheet`, `RulesImportScreen`, `CustomProxyEditorScreen`, `OrbotIncludeAppsScreen`, `WgEditorScreen`, `AutomationScreen`, `SummaryStatsFilterSheet`, `RpnSsidsScreen`, `AutoExcludeCountriesSheet`) and prompts on stale conflicts. F-3 passes scoped `host`, `ip`, `minAgoStart`, `minAgoEnd`, `windowLabel` and `eventId` into `NetworkLogsScreen` with removable scope chips and focused-row highlight. F-4 adds `completeRpnActivation` to clear obsolete purchase/offer/checkout/recovery entries while preserving the caller stack, and `completeBackupRestore` to reset navigation and bump `dataEpoch`.
- **Tests updated:** Adjusted `tests/fidelity.cjs` for full-page `logInterval`, `firewallAssist`, `orbot`/`orbotIncludeApps` (`Apply`), `connTracker`, `rpnStats` (`Last 24 hours`) and visible Back buttons; verified syntax with `node --check tests/fidelity.cjs`.

**Verified locally.** `tsc --noEmit` (via `lint_applet` and `npm run build`) passed with 0 errors. `vite build` succeeded (`dist/index.html` 1,338.29 kB | gzip: 390.45 kB). `cmp dist/index.html rethink-standalone.html` matched byte-for-byte with git blob `c734d1dea221f676c7a61facafbbc6214fe0ffd3`. No screenshots generated.

**Limits / pending verification.** Playwright and Chromium are not installed in this environment, so `tests/fidelity.cjs` and interactive browser checks (including the three-theme scrim assertions, touch gestures, F-1–F-4 runtime flows, RTL mirroring and focus restoration) have **not** been executed on the new standalone HTML. Version remains `1.5.0` pending owner review. Changes are local and not pushed to GitHub.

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
