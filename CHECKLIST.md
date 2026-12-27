# Rethink UI · current handoff

**Next — Implementer (AI Studio).** Fix the confirmed visual discrepancies below without changing screens already substantially similar. Preserve unsynced work. Regenerate the captures after the targeted corrections, then return the reviewer to the affected pairs. The owner has not approved the baseline yet.

**V5 visual review.** Inspected all 26 Android WebP / Chromium PNG pairs at comparable content width. Reviewed revision: [main `193c294`](https://github.com/wenli767/rethink-ui-prototype/commit/193c294bd94a8779ae5998ad1a7f3c23d7de79f7). Capture source: [`8472448`](https://github.com/wenli767/rethink-ui-prototype/commit/847244885dd6c77aff9000a9bc6bbca1b99d6923). [Run 52062938573](https://github.com/wenli767/rethink-ui-prototype/actions/runs/52062938573) passed. V5 manifest and standalone HTML blob match the source. All 26 PNGs are byte-identical to screenshots-v4; this source revision changes RPN routing/session behavior, not the visible screenshots. The Android references are the restored, less-redacted originals. Ignore system bars and fictional fixture values; compare only overlapping regions of scrolling captures.

## Visual outcomes

**Substantially similar in the visible overlap (14):** `anti-censorship`, `apps`, `configure`, `dns`, `dns-blocklists`, `firewall-universal`, `home-mode`, `home-paused`, `home-stopped`, `logs-network`, `proxy`, `rpn-dashboard`, `rpn-location`, `settings`.

**Materially deficient (11):** `about`, `blocked-apps`, `blocked-domains`, `firewall`, `home-allowed`, `home-allowed-alt`, `home-blocked`, `home-interval`, `network`, `rpn-account`, `rpn-purchase`.

**Incomplete evidence (1):** `stats`. V5 shows the summary, allowed apps, blocked apps and the beginning of contacted countries. The Android long capture also shows the lower country, domain and IP sections. Do not mark the whole Stats screen verified from this viewport.

**Separate capture still missing:** The `rpn-dashboard.png` image is correctly the full-screen dashboard opened from the Home RPN card (no bottom navigation). The root RPN tab is a different `ServerSelectionScreen isRoot` destination with bottom navigation. The capture test checks tab selection and return/reload paths, but the manifest has no screenshot of the root RPN tab. Its visual fidelity remains unverified.

## Needs implementation

1. **Home — `home-allowed`, `home-allowed-alt`, `home-blocked`:** V5 still renders only the selected Allowed or Blocked total. Android shows both totals side by side, with the inactive one dimmed. The blocked-app assist card still uses overlapping letter initials (J/W/N) rather than overlapping app-icon badges and the overflow count.
2. **Home interval — `home-interval`:** Each app row still shows two colored numbers at the right. Android shows one status-colored total. Replace the letter avatars with app icons while preserving the app name, connection count and row spacing. The two summary cards at the top are correct and should remain.
3. **Blocked lists — `blocked-apps`, `blocked-domains`:** The subtitle still says “Last 15 minutes” instead of the Android app/domain counts. App rows still use initials and generic “Background” labels, omitting blocked counts and the actual block reason. Domain rows omit the app icon and blocked-count/reason details. Preserve the Allow/Trust actions.
4. **Firewall — `firewall`:** The Universal firewall description wraps to fewer lines than Android, making the first card and Per App section start too high. Match Android's text scale, line wrapping and resulting vertical spacing.
5. **Network — `network`:** The reset icon is now correct, but the descriptions remain smaller and wrap into fewer lines than Android. Restore the original text scale and row heights without changing the switch alignment.
6. **RPN plan screens — `rpn-account`, `rpn-purchase`:** The plan card is too short and the tier title too small compared with Android. The Android capture shows a Cancelled status pill; V5 shows green Active. Match the captured status treatment and card proportions. Preserve the different Account and Purchase actions.
7. **About — `about`:** Contributors appears in the V5 viewport before the bottom navigation, while the Android capture shows only Check for app updates in that visible area. Restore the original vertical spacing/content position; do not simply remove a legitimate lower-page item if it belongs below the fold.

## Additional review notes

- `apps` and `logs-network` now have the correct overall row structures and key fields. Their icon artwork remains generic rather than matching the Android app icons; treat this as a secondary fidelity improvement, not a reason to reopen their layout.
- `firewall-universal` is substantially similar, but the unknown-source rule icon still differs from Android's unknown-app symbol.
- `configure`, `dns` and `rpn-location` are scrolling captures; only the visible overlapping portions were reviewed.
- The automated V5 capture run passed. Its capture script exercises the full-screen Home-card RPN route, RPN tab selection, return to Home and saved-session reload. This review did not perform additional manual interaction checks.

[Handoff rules](AGENTS.md) · [Verification guide](verification/README.md) · [V5 captures](https://github.com/wenli767/rethink-ui-prototype/tree/screenshots-v5/verification/captures)
