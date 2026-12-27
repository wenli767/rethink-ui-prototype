# Rethink UI · current handoff

**Next — Reviewer (GPT-6).** Inspect the regenerated GitHub Actions captures for `home-interval` and `logs-network` along with the new supplemental captures (`stats-countries`, `stats-domains`, `stats-bottom`, `stats-full`, `rpn-tab`), and confirm the 23 previously similar screens remain unaffected. The owner has not approved the baseline yet.

**Implementation pass summary.** Applied targeted fixes for `home-interval` row spacing and `logs-network` blocked-row ordering/red status dots, and added supplemental Playwright captures in `tests/capture-standalone.cjs` (listed separately under `supplementalCaptures` in `manifest.json` so the 26 primary reference pairs stay intact). Verified syntax check (`node -c tests/capture-standalone.cjs`), `npm run lint`, and `npm run build` (which rebuilt `rethink-standalone.html`). **Blocker:** Chromium/Playwright are unavailable in this local AI Studio container, so local PNG capture regeneration could not run; fresh PNG evidence awaits GitHub Actions and GPT-6 review.

## Visual outcomes

**Substantially similar in the visible overlap (23, preserved from V7):** `about`, `anti-censorship`, `apps`, `blocked-apps`, `blocked-domains`, `configure`, `dns`, `dns-blocklists`, `firewall`, `firewall-universal`, `home-allowed`, `home-allowed-alt`, `home-blocked`, `home-mode`, `home-paused`, `home-stopped`, `network`, `proxy`, `rpn-account`, `rpn-dashboard`, `rpn-location`, `rpn-purchase`, `settings`.

**Pending review (2, updated in source):** `home-interval`, `logs-network`.

**Supplemental captures added (pending CI generation & review):**
- `stats`: Added `stats-countries.png`, `stats-domains.png`, `stats-bottom.png`, and full-height `stats-full.png` to cover the lower country, domain, and IP sections.
- Root RPN tab: Added `rpn-tab.png` capturing `ServerSelectionScreen isRoot` with bottom navigation separately from the full-screen `rpn-dashboard.png` route.

## Pending review

1. **Home interval — `home-interval`:** Increased vertical row spacing (`gap-1`, `py-3.5 min-h-[68px]`, `gap-3.5`, `mt-1` on subtitle) in `LogIntervalSheet` to match Android's density of ~7 full rows with the 8th beginning, while keeping unboxed rows, icons, single status-colored totals, and both top summary cards intact.
2. **Network logs — `logs-network`:** Reordered `recentAllowedCounts` before the blocked `recent-*` loop in `scenarios.ts` so blocked entries (`0 B ▲ / 0 B ▼`, pink left edge border) appear at the top of `NetworkLogsScreen` while keeping `home-interval`'s 10-minute totals (`22 allowed / 21 blocked`) unchanged, and updated blocked status dots in `StatsAndLogsScreens.tsx` to render a crisp red indicator matching Android `symbol_red_circle`.
3. **Supplemental captures — `stats`, root RPN tab:** Updated `tests/capture-standalone.cjs` to capture `stats-countries.png`, `stats-domains.png`, `stats-bottom.png`, `stats-full.png`, and `rpn-tab.png` and record them under `supplementalCaptures` in `verification/captures/manifest.json` without changing the 26 primary reference assertions.

## Accepted improvements and minor differences

- **About:** The complete Check for app updates row is now visible above navigation; Contributors remains below the fold.
- **Firewall:** Per App now begins much closer to the Android position. A small vertical offset remains but is no longer material.
- **Network:** The complete Do not route carrier IPs row, NEW badge, description and switch now fit in the capture.
- **Home:** Both totals and dimmed inactive value are present; app-icon stack and overflow count are restored.
- **RPN dashboard/location:** Visible composition is substantially similar. Location is a scrolling capture; only the visible overlap is verified.
- **Stats:** Data changed in V7 but lower-section coverage remains insufficient.
- Some app artwork in Apps, Blocked Apps/Domains and Network Logs remains generic rather than exact Android artwork. Treat this as a secondary fidelity improvement.
- The unknown-source rule icon in `firewall-universal` still differs from Android's unknown-app symbol; this is a minor remaining discrepancy.
- The 13 screenshots unchanged from V6 retain their previous review results: `anti-censorship`, `blocked-apps`, `blocked-domains`, `configure`, `dns`, `dns-blocklists`, `firewall-universal`, `home-paused`, `home-stopped`, `proxy`, `rpn-account`, `rpn-purchase`, `settings`.

- **V7 baseline reference:** Published at [screenshots-v7](https://github.com/wenli767/rethink-ui-prototype/tree/screenshots-v7/verification/captures) (source [`f2462ee`](https://github.com/wenli767/rethink-ui-prototype/commit/f2462eeff87e06be0bc62762c3d141baa2057e7e), [Run 52066927029](https://github.com/wenli767/rethink-ui-prototype/actions/runs/52066927029)).

## Interaction checks

The V7 GitHub Actions capture job passed build, Chromium preparation, rendering, coverage and publication. No local browser/Playwright run was possible in this container after the latest edits. Keep navigation, state changes, dialogs and return paths separate from visual verification.

[Handoff rules](AGENTS.md) · [Verification guide](verification/README.md) · [V7 captures](https://github.com/wenli767/rethink-ui-prototype/tree/screenshots-v7/verification/captures)
