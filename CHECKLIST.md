# Rethink UI · current handoff

**Next — Reviewer (GPT-6).** Inspect the regenerated GitHub Actions captures for the four updated screens (`about`, `firewall`, `home-interval`, `network`) once published, and verify the 21 previously similar screens (`home-allowed`, `home-allowed-alt`, `home-blocked`, `blocked-apps`, `blocked-domains`, etc.) remain unaffected. The owner has not approved the baseline yet.

**Implementation pass summary.** Targeted fixes for all four V6 deficiencies were applied and verified with `npm run lint` and `npm run build` (which rebuilt `rethink-standalone.html`). **Blocker:** Chromium/Playwright are unavailable in this local AI Studio container, so local PNG capture regeneration and visual inspection could not run; final visual verification awaits GitHub Actions PNG publication and GPT-6 review.

## Visual outcomes

**Substantially similar in the visible overlap (21, preserved from V6):** `anti-censorship`, `apps`, `blocked-apps`, `blocked-domains`, `configure`, `dns`, `dns-blocklists`, `firewall-universal`, `home-allowed`, `home-allowed-alt`, `home-blocked`, `home-mode`, `home-paused`, `home-stopped`, `logs-network`, `proxy`, `rpn-account`, `rpn-dashboard`, `rpn-location`, `rpn-purchase`, `settings`.

**Pending review (4, updated in source):** `about`, `firewall`, `home-interval`, `network`.

**Incomplete evidence (1):** `stats`. Its 780px render shows the summary, allowed apps, blocked apps and the beginning of contacted countries. The Android long capture also shows lower country, domain and IP sections. Do not mark the full Stats screen verified.

**Separate capture still missing:** `rpn-dashboard.png` is the full-screen dashboard opened from the Home RPN card, correctly without bottom navigation. The root RPN tab is a different `ServerSelectionScreen isRoot` destination with bottom navigation. The automated capture test exercises tab selection and return/reload paths, but there is no screenshot of the root RPN tab. Its visual fidelity remains unverified.

## Pending review

1. **About — `about`:** Reduced vertical spacing above `Check for app updates` in `AboutScreen` (keeping `Contributors` below the 694px content fold above the 86px bottom navigation bar) so the complete `Check for app updates` row renders cleanly without clipping.
2. **Firewall — `firewall`:** Reduced card padding, row vertical padding, divider vertical margins, and description line height on `FirewallSettingsScreen` (removing the extra spacer before `Per App`) while keeping horizontal padding, text size, and wrapping unchanged.
3. **Home interval — `home-interval`:** Removed card backgrounds around app rows in `LogIntervalSheet` so rows render unboxed directly on the sheet background matching Android (with rotating chevron and indented expanded rows), and added allowed connection events to the `capturedHome` 10-minute window in `scenarios.ts` (10m total: 22 allowed / 21 blocked) so allowed-majority totals render blue (`Reader`, `Maps`, `Music`, `Notes`) and blocked-majority totals render pink (`Chat`, `Journal`, `Weather`, `Clock`, `Scanner`) while keeping blocked counts and both top summary cards intact.
4. **Network — `network`:** Reduced top scroll padding, card padding, row vertical padding, divider vertical margins, and description line height on `TunnelSettingsScreen` so the complete `Do not route carrier IPs` row, `NEW` badge, description, and switch fit within the 780px viewport while keeping wrapping and switch alignment intact.

## Verified improvements and remaining minor differences

- **V6 baseline reference:** Published at [screenshots-v6](https://github.com/wenli767/rethink-ui-prototype/tree/screenshots-v6/verification/captures) (source [`5c5c42e`](https://github.com/wenli767/rethink-ui-prototype/commit/5c5c42ec2517a744573a459c02e66e6fe46c7e15), [Run 52065223525](https://github.com/wenli767/rethink-ui-prototype/actions/runs/52065223525)).
- **Home:** Both Allowed and Blocked totals are now visible together, with the inactive total dimmed. The blocked-app stack uses overlapping icon badges and overflow count. Note: adding allowed events to the `capturedHome` latest 10-minute bucket raises the Home allowed count slightly without altering blocked totals or layout; please re-confirm `home-allowed`, `home-allowed-alt`, and `home-blocked` on the next capture.
- **Blocked Apps/Domains:** Counts, app icons, blocked totals, reasons, attribution and relative timestamps are now represented. The fictional counts and identities need not match Android.
- **RPN Account/Purchase:** Cancelled status, larger plan card and tier hierarchy now closely match the Android captures.
- **Firewall Universal, Home mode and Network Logs:** These three previously preserved screenshots changed in V6 and were inspected. Their visible layouts remain substantially similar.
- Some app artwork in Apps, Blocked Apps/Domains and Network Logs is generic rather than the exact Android app icon. Treat this as a secondary fidelity improvement; the primary row structures and information hierarchy now match.
- The unknown-source rule icon in `firewall-universal` still differs from Android's unknown-app symbol.
- `configure`, `dns` and `rpn-location` are scrolling captures; only the visible overlapping portions were reviewed.

## Interaction checks

The V6 GitHub Actions capture job passed its scripted capture/coverage process. No local browser/Playwright run was possible in this container after the latest edits. Keep navigation, state changes, dialogs and return paths separate from visual verification.

[Handoff rules](AGENTS.md) · [Verification guide](verification/README.md) · [V6 captures](https://github.com/wenli767/rethink-ui-prototype/tree/screenshots-v6/verification/captures)
