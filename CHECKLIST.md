# Rethink fidelity branch

**Next action** — compare the three Home sheets, Configure and the alternate Home capture. Exercise assistance, interval changes, proxy routing and mode restrictions. Continue down the queue. First build from main 2128081. The results below apply to the code in this checklist's commit unless superseded.

[Android source pin](https://github.com/wenli767/rethink-app/tree/c9320978e83d1867ea1e17ab869d61eb3fdfc064) · [Capture guide](reference/captures/README.md) · [Source index](reference/index.md) · [Entry points](reference/screens.md)

Start with the corresponding capture and copied handler/layout. Resolve missing symbols only in the pinned source. Real components and fictional local state only. Keep main and reference/ unchanged. Use website release, English dark compact first. Capture builds are unknown. Distinguish channel gating from unverified paths.

## Reproduce

Run `npm ci`, `npm run build`, then `node tests/fidelity.cjs` with Playwright 1.62.1 and Chromium available to Node. For this Work Chat environment install `@sparticuz/chromium@133.0.0` in a separate tools directory with Playwright and set NODE_PATH to its node_modules and USE_SPARTICUZ=1. Set CAPTURES to an external scratch directory to inspect temporary renders. Browser setup and checks live in [tests/fidelity.cjs](tests/fidelity.cjs). No reference images in the build. A previous unrendered audit from main is superseded, including the claim that Pause should stop protection.

## Evidence

390 × 780 CSS pixels at default font scale, excluding Android system bars. Compare masked areas using fictional values. Appearance and behavior are independent. Audited = identified or failed, Implemented = awaiting test, Verified = matching render or exercised behavior for the specified check, Blocked = missing evidence. Keep failures open. Check remaining conditional and nested controls even for screens with verified checks.

| State and reference | Appearance | Behavior tested in Chromium | Outstanding |
|---|---|---|---|
| capturedHome → home-allowed, home-blocked | Audited against both. Matched card grid, wordmark, single line rule, labels, Apps visibility and action positions. Different event intensities and fictional values. | Verified HomeScreenFragment.getProxyStatus counts 1/1/0/0, changing mx to failing yields 1/0/1/0 and failing detail. Reload fixture restores original. Blocked switches chart. | Check timer-driven pager, series and top apps, wide layout. |
| Home → Pause, home-paused | Audited. Centered timer, three controls and simulated firewall count. Note is masked on device. | Verified PauseActivity center resumes to protected Home, +60/−60s, 200ms hold repeat, release, expiry and noTunnel failure. Missing constant resolved in upstream service/PauseTimer.kt. | Check cancellation and boundary gestures. |
| running → STOP, home-stopped | Audited. Visible START, muted cards, no chart. | Verified HomeScreenFragment.handleAlwaysOnVpn immediate normal stop and restart, lockdown cancellation, other VPN conflict, local denial, consent cancellation and retry. | OS prompts simulated, verify battery and settings branches. |
| Apps → Reader → Back | Blocked for detail image. | Verified app list retains Reader search and scroll after opening Music. HomeScreenActivity Back from Configure and exit/reopen passed. | Verify selection, sorting, filters and draft rollback. |

## Remaining queue

| Order | Flow and priority checks | Capture names without .webp |
|---|---|---|
| 1 | Calibrate Home, tab bar and Pause. Resume must return to protected Home. Run the three early checks above, including Apps restoration. | home-allowed, home-paused |
| 2 | Finish Home and Configure. Check blocked activity, start and stop, permissions, lockdown, mode restrictions, chart drill-down, exceptions and root Back. | home-allowed-alt, home-blocked, home-stopped, home-mode, home-interval, blocked-apps, blocked-domains, configure |
| 3 | Apps and firewall. Check filtering, app details, Wi-Fi and mobile rules, exceptions, imports and row versus switch behavior. | apps, firewall, firewall-universal |
| 4 | DNS. Follow provider selection, custom entries, record types and blocklist edits through Apply and Discard. | dns, dns-blocklists |
| 5 | Proxies. Follow WireGuard creation, detail, app assignment, conflicts, Orbot, HTTP and SOCKS5. | proxy |
| 6 | Network and preferences. Check dependent settings, diagnostics, automation, backup, restore, cancellation and failure. | network, anti-censorship, settings |
| 7 | Stats and logs. Restore the missing country map from source assets where available. Exercise filters, detail sheets and return positions. | stats, logs-network |
| 8 | RPN and remaining paths. Check channel and entitlement branches, location, account, purchase simulation, onboarding, About, alerts and app lock. | rpn-dashboard, rpn-location, rpn-account, rpn-purchase, about |


At each checkpoint test affected callers, commit code and evidence together and verify the remote files. Reconcile every reachable Android destination with React before acceptance. All 26 matching renders, all conditional paths, clean rebuild, fresh browser run and zero unresolved reproducible mismatches are required for full acceptance. Missing captures remain blocked. Group capture requests by navigation path. No redesign or merge.

Known gaps carried forward from main include missing Stats map, unverified secondary screens, fonts and native motion differences, locale copy, simulated account, device and external effects. Preserve prior evidence in Git history.

