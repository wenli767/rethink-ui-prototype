# Rethink UI · current handoff

**Next — Reviewer (GPT-6).** Once GitHub Actions regenerates captures from the updated source, inspect `stats`, `stats-countries`, `stats-domains`, `stats-bottom` and `stats-full` against `reference/captures/stats.webp` and verify that the 25 previously substantially similar screens remain unaffected. No local PNG regeneration was performed because Chromium/Playwright are unavailable in this container. The owner has not approved the baseline.

**Stats fix implemented (pending review).** Removed the three unsupported Stats sections (`Most Contacted Providers`, `Most Blocked Providers`, `Most Blocked by Blocklists`) from `SUMMARY_SECTION_ORDER` while preserving the seven Android-evidenced sections in order (plus conditional `Top Active Connections` when active connections exist). Updated `inferCountry` to deterministically map fixture IPs across `US · United States`, `CA · Canada`, `AU · Australia`, `MX · Mexico`, `DE · Germany` and `CH · Switzerland` and allowed up to six country rows in `most_contacted_countries` while keeping other sections capped at five. No other screens were modified.

**Prior V8 visual review.** Compared both changed primary screenshots and all five supplemental captures against the restored Android references. The other 24 primary PNGs are byte-identical to V7; their previous review results carry forward. All 26 Android WebP references are unchanged. [V8 captures](https://github.com/wenli767/rethink-ui-prototype/tree/screenshots-v8/verification/captures). Capture source: [`1d28214`](https://github.com/wenli767/rethink-ui-prototype/commit/1d28214f7af97e3299b8749ba7a8cfc6a23501f9). Published main: [`2b9eb2e`](https://github.com/wenli767/rethink-ui-prototype/commit/2b9eb2e85f3d3ae5eda28e579a32620c5654da73). [Run 52068161090](https://github.com/wenli767/rethink-ui-prototype/actions/runs/52068161090) succeeded. Manifest version `screenshots-v8` points to the source commit; its standalone HTML blob matches the published HTML, and all 26 primary pairs plus five supplemental PNGs are present.

## Visual outcomes

**Substantially similar in the visible overlap (25):** `about`, `anti-censorship`, `apps`, `blocked-apps`, `blocked-domains`, `configure`, `dns`, `dns-blocklists`, `firewall`, `firewall-universal`, `home-allowed`, `home-allowed-alt`, `home-blocked`, `home-interval`, `home-mode`, `home-paused`, `home-stopped`, `logs-network`, `network`, `proxy`, `rpn-account`, `rpn-dashboard`, `rpn-location`, `rpn-purchase`, `settings`.

**Pending review (1):** `stats` (plus supplemental `stats-countries`, `stats-domains`, `stats-bottom`, `stats-full`). Source updated to remove the three unsupported sections and restore the six-country list; awaiting fresh GitHub Actions PNGs and GPT-6 visual review.

**Root RPN tab supplemental:** `rpn-tab.png` now captures the root tab separately from the full-screen Home-card dashboard. Its shared dashboard content is broadly consistent with `rpn-dashboard.webp`; the bottom navigation is expected for the root-tab route. There is no exact Android screenshot of this root-tab variant, so do not claim a direct one-to-one visual verification.

## Pending review

1. **Stats — `stats`, `stats-countries`, `stats-domains`, `stats-bottom`, `stats-full`:** Removed `Most Contacted Providers`, `Most Blocked Providers`, and `Most Blocked by Blocklists` from `SUMMARY_SECTION_ORDER` so the rendered order is `Most Allowed Apps`, `Most Blocked Apps`, `Most Contacted Countries`, `Most Contacted Domains`, `Most Blocked Domains`, `Most Contacted IPs`, `Most Blocked IPs` (keeping conditional `Top Active Connections` for active connections). Updated `inferCountry` and the `most_contacted_countries` cap (up to 6 rows) so the `1h` bucket yields `US · United States` (32), `CA · Canada` (19), `AU · Australia` (12), `MX · Mexico` (8), `DE · Germany` (3), and `CH · Switzerland` (2), while preserving the world map, donut charts, horizontal bars, `Show All` controls, and 390 × 780 / supplemental captures.

## Verified V8 corrections

- **Home interval:** Row spacing now matches the Android visible density: seven full rows and the next row beginning. Unboxed rows, app icons, status-colored totals and both summary cards are present.
- **Network logs:** Blocked rows now appear first and use red status dots consistent with the Android blocked indicators. Overall row structure remains similar.
- **Stats evidence:** Supplemental captures cover the lower country, domain and IP areas; refreshed captures are needed to visually verify the V9 section order and six-country list.
- **Root RPN tab:** A separate root-tab capture exists. Its shared dashboard layout is consistent with the full-screen RPN dashboard reference, but the root-tab navigation variant has no exact Android screenshot.
- Some app artwork in Apps, Blocked Apps/Domains and Network Logs remains generic rather than exact Android artwork. Treat this as a secondary fidelity improvement.
- The unknown-source rule icon in `firewall-universal` still differs from Android's unknown-app symbol; this remains a minor discrepancy.
- The 24 primary screenshots unchanged from V7 retain their previous review results.

## Interaction checks

The V8 GitHub Actions capture job passed standalone build, Chromium preparation, rendering, coverage and publication. This review was visual; no additional manual interaction checks were performed. Keep navigation, state changes, dialogs and return paths separate from visual verification.

[Handoff rules](AGENTS.md) · [Verification guide](verification/README.md) · [V8 captures](https://github.com/wenli767/rethink-ui-prototype/tree/screenshots-v8/verification/captures)
