# Rethink UI · current handoff

**Next — Implementer (AI Studio).** Fix the two remaining visual defects: `home-interval` row density and the blocked-state indicator color in `logs-network`. Add supplemental screenshot evidence for the lower Stats sections and the separate root RPN tab. Preserve the 23 substantially similar screens. The owner has not approved the baseline.

**V7 visual review.** Inspected all 13 PNGs changed from V6 against their matching Android originals. The other 13 PNGs are byte-identical to V6; all 26 Android originals are also unchanged, so V6 findings carry forward for those 13 pairs. [V7 captures](https://github.com/wenli767/rethink-ui-prototype/tree/screenshots-v7/verification/captures). Capture source: [`f2462ee`](https://github.com/wenli767/rethink-ui-prototype/commit/f2462eeff87e06be0bc62762c3d141baa2057e7e). Published main: [`1899659`](https://github.com/wenli767/rethink-ui-prototype/commit/1899659b0abc837eb0c835b6fe16cdf752ce99f8). [Run 52066927029](https://github.com/wenli767/rethink-ui-prototype/actions/runs/52066927029) succeeded. Manifest version `screenshots-v7` points to the source commit; its standalone blob matches the published HTML, and all 26 PNG/WebP pairs are present.

## Visual outcomes

**Substantially similar in the visible overlap (23):** `about`, `anti-censorship`, `apps`, `blocked-apps`, `blocked-domains`, `configure`, `dns`, `dns-blocklists`, `firewall`, `firewall-universal`, `home-allowed`, `home-allowed-alt`, `home-blocked`, `home-mode`, `home-paused`, `home-stopped`, `network`, `proxy`, `rpn-account`, `rpn-dashboard`, `rpn-location`, `rpn-purchase`, `settings`.

**Materially deficient (2):** `home-interval`, `logs-network`.

**Incomplete evidence (1):** `stats`. V7 still shows only the summary, allowed apps, blocked apps and the beginning of contacted countries. The Android long capture also shows the lower country, domain and IP sections. Add supplemental scrolled captures rather than treating the first viewport as the complete screen.

**Separate capture still missing:** `rpn-dashboard.png` is the full-screen dashboard opened from the Home RPN card, correctly without bottom navigation. The root RPN tab is a different `ServerSelectionScreen isRoot` destination with bottom navigation. It is exercised by the capture test but has no screenshot. Add a separate root-tab capture.

## Needs implementation

1. **Home interval — `home-interval`:** Unboxed rows, app icons, one status-colored total per row and both summary cards are now correct. However, row spacing is still too tight: V7 fits nine full rows in the viewport, while Android shows seven full rows and the next row beginning. Increase vertical row spacing/padding to match Android's visible density without changing the correct colors, icons or summary cards.
2. **Network logs — `logs-network`:** Overall layout and row fields are substantially similar, but the Android blocked entries use red/pink status dots. V7 shows blue dots despite the pink blocked-edge indicator. Make the status dot consistent with the captured blocked state and the Android reference.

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

## Interaction checks

The V7 GitHub Actions capture job passed build, Chromium preparation, rendering, coverage and publication. This review was visual; no additional manual interaction checks were performed. Keep navigation, state changes, dialogs and return paths separate from visual verification.

[Handoff rules](AGENTS.md) · [Verification guide](verification/README.md) · [V7 captures](https://github.com/wenli767/rethink-ui-prototype/tree/screenshots-v7/verification/captures)
