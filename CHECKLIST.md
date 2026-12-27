# Rethink UI · current handoff

**Next — Reviewer (GPT-6).** Inspect the regenerated GitHub Actions captures for the 11 affected screens (`about`, `blocked-apps`, `blocked-domains`, `firewall`, `home-allowed`, `home-allowed-alt`, `home-blocked`, `home-interval`, `network`, `rpn-account`, `rpn-purchase`) once the next CI capture run publishes updated PNGs, and verify all 14 preserved screens remain unchanged. The owner has not approved the baseline yet.

**Implementation pass summary.** Source edits for all 7 V5 review items were completed and verified with `npm run lint` and `npm run build` (which rebuilt `rethink-standalone.html`). **Blocker:** Chromium/Playwright are unavailable in this local AI Studio container, so local PNG regeneration and visual inspection did not run; final visual verification awaits GitHub Actions PNG captures and GPT-6 review.

## Visual outcomes

**Substantially similar in the visible overlap (14, preserved):** `anti-censorship`, `apps`, `configure`, `dns`, `dns-blocklists`, `firewall-universal`, `home-mode`, `home-paused`, `home-stopped`, `logs-network`, `proxy`, `rpn-dashboard`, `rpn-location`, `settings`.

**Pending review (11, updated in source):** `about`, `blocked-apps`, `blocked-domains`, `firewall`, `home-allowed`, `home-allowed-alt`, `home-blocked`, `home-interval`, `network`, `rpn-account`, `rpn-purchase`.

**Incomplete evidence (1):** `stats`. V5 shows the summary, allowed apps, blocked apps and the beginning of contacted countries. The Android long capture also shows the lower country, domain and IP sections. Do not mark the whole Stats screen verified from this viewport.

**Separate capture still missing:** The `rpn-dashboard.png` image is correctly the full-screen dashboard opened from the Home RPN card (no bottom navigation). The root RPN tab is a different `ServerSelectionScreen isRoot` destination with bottom navigation. The capture test checks tab selection and return/reload paths, but the manifest has no screenshot of the root RPN tab. Its visual fidelity remains unverified.

## Pending review

1. **Home — `home-allowed`, `home-allowed-alt`, `home-blocked`:** Updated `HomeScreen` logs card to render both Allowed and Blocked totals side by side with the inactive column dimmed, and replaced blocked-app letter initials on the assist card with overlapping `AppIconBadge` icons plus `+N` overflow count.
2. **Home interval — `home-interval`:** Updated `LogIntervalSheet` in `HomeOverlays` to left-align the interval range label, replace letter avatars with `AppIconBadge` icons, and display one status-colored total per app row while keeping both top summary cards intact.
3. **Blocked lists — `blocked-apps`, `blocked-domains`:** Updated `FirewallAssistSheet` in `HomeOverlays` and recent captured events in `scenarios.ts` to show `{apps} apps · {domains} domains`, circular `AppIconBadge` icons on both tabs, aggregated blocked counts, block sources (`Firewall` / `DNS` / `Firewall · DNS`), relative timestamps (`Just now` / `N min ago`), and multi-app attribution (`+ N other...`) while preserving Allow (15 min) / Revoke and Trust / Undo actions.
4. **Firewall — `firewall`:** Updated `FirewallSettingsScreen` using per-screen `SettingsRow` typography, column width, and card/row spacing overrides so description wrapping and `Per App` spacing match Android without modifying shared defaults used by `settings` or `configure`.
5. **Network — `network`:** Updated `TunnelSettingsScreen` using per-screen `SettingsRow` description typography, wrapping column width, top-aligned `NEW` badge, and row heights matching Android while preserving `ic_backup_restore` and switch alignment.
6. **RPN plan screens — `rpn-account`, `rpn-purchase`:** Updated `RpnManagePurchaseScreen` card height (`min-h-[208px]`), larger `Standard.tier` title, and `Cancelled` status pill treatment driven by `subscriptionCancelled` in `SimulationState` (default `true` for valid preview state; cleared on simulated checkout/recovery), preserving Account and Purchase action rows.
7. **About — `about`:** Increased vertical spacing across the `RETHINK` header, intro card padding/leading, quick-action buttons, and `App` section in `AboutScreen` so `Check for app updates` sits cleanly in the visible viewport and `Contributors` moves below the fold.

## Additional review notes

- `apps` and `logs-network` still use generic icon artwork rather than matching the Android app icons; tracked as a secondary fidelity improvement, not a blocker on their layout.
- `firewall-universal` remains substantially similar; the unknown-source rule icon still differs from Android's unknown-app symbol.
- `configure`, `dns` and `rpn-location` are scrolling captures; only the visible overlapping portions were reviewed.
- `vite.config.ts` was updated with `server.allowedHosts: true` for hosted preview compatibility.

[Handoff rules](AGENTS.md) · [Verification guide](verification/README.md) · [V5 captures](https://github.com/wenli767/rethink-ui-prototype/tree/screenshots-v5/verification/captures)
