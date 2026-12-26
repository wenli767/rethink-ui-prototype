# RethinkDNS React Replica — Checklist

This checklist tracks fidelity against the authoritative Android Kotlin/XML sources under `/reference/`, plus remaining gaps and un-audited screens.

## Visual Comparison Status
- [26 Android captures](reference/captures/README.md) available. Visual comparison pending. Record the capture name, preview width, state, differences and interaction result per comparison. Keep unseen states and masked details marked unverified.
- Colors, spacing, typography, card radii (`8dp` default `MaterialCardView`, `16dp` Stats usage / Home Assist, `18dp` Home Proxy/Apps/Logs, `24dp` Home DNS), bottom navigation bar, and **122 extracted SVG icons** in `src/components/iconData.ts` are derived directly from `/reference/android/.../*.xml.txt` and `appearance.md`.
- Local drawable bitmaps in `/public/assets/` come from `/reference/`. No generated images or external URLs are used.
- Wait for user approval before redesigning anything.

## Hidden Simulation Controls
- Press **Alt+D** (or **Ctrl+Shift+D**) or **hold the Home uptime text for 1 second** to open the simulation drawer.
- All 26 scenarios from `/src/data/scenarios.json`, Reset, theme/font-scale toggles, network/DNS/handshake/permission toggles, system flags, and repeatable **"Simulate lookup (Reader → ads.example)"**.
- No visible demo toolbar in normal usage.

## Audited Screens (Home, Configure, DNS, Stats)
- [x] **Home** (`HomeContent.kt.txt`, `HomeScreenFragment.kt.txt`, `view_home_logs_traffic.xml.txt`)
  - Real horizontal pointer swipe gestures on both the Firewall Rules pager (`>=32px`) and Logs pager (`>=36px`); removed invented always-visible `‹ ›` buttons on the Logs card.
  - `disableLogsCard()`: hides the entire Logs card when stopped or `logging === false` (removed invented placeholder).
  - `applyProxyHealthColorScheme()`: semantic accent colors only when `rpnActive` is true; stepped monochrome alpha (`1.0 / 0.6 / 0.35`) for non-RPN proxies; `Stopped` column always neutral `0.35` alpha.
  - `disabledDnsCard()`: shows `DNS · off` at `0.75` alpha and hides latency.
  - `disableAppsCard()`: dims 2×2 metric grid (`0.35` alpha), hides `APPS` label, leaves total blank.
  - Rules card: `0.45` alpha and `0` counts when `!firewallActive`.
  - Logs Activity & Top Apps pages: `0.7` alpha on unselected header, joined shared-stroke toggle pairs, pill legend swatches (`6×3`), `TrafficSplineChart` `1:2:2:2:1` bottom axis (`24h | 18h | 12h | 6h | now`), `"Nothing to show yet"` empty state.
- [x] **Configure** (`SettingsMenus.kt.txt`, `SettingsComponents.kt.txt`)
  - Default `SettingsCard` aligned to `8dp` corner radius, `5dp` vertical padding, `8dp` horizontal margin.
  - Verbatim `strings.xml` titles/descriptions, `RETHINK` / `RETHINK α` (`24px`, `6px` tracking, `0.55` opacity), `11px` subtitle (`0.45` opacity), `56px` group label left inset, `16px` row padding, `16px` icon-to-text gap, `100px` bottom nav clearance, debug-gated `Advanced` row.
- [x] **DNS** (`DnsSettingsScreen.kt.txt`, `DnsProtocolGrid.kt.txt`, `strings.xml.txt`)
  - Removed invented 4-tab bar (`Configure | Providers | Blocklists | Logs`).
  - Exact `Global` header row with Restore defaults confirmation dialog (`Cancel` / `Proceed`) and spinning Refresh action; conditional automation warning card.
  - Radio card: `System DNS` (with `ic_info_white_16` info dialog + `Copy`/`Okay`), `Other DNS` → new `DnsProtocolGridScreen`, `Rethink DNS`, `Smart DNS`, and 50%-alpha connected status row.
  - Exact `Rules`, `Filtering`, and `Advanced` cards with verbatim `strings.xml` copy, 7 newly extracted exact Android icons (`ic_info_white_16`, `ic_fav_icon`, `ic_prevent_dns_proxy`, `ic_undelegated_domain`, `ic_captive_portal_setting`, `ic_use_fallback_bypass`, `ic_arrow_down_small`), `60px` inset row dividers, inverted `Never proxy DNS`, and app-backed `DNSProxy` gating on `Never proxy DNS` and `Prevent DNS leaks`.
  - New `DnsProtocolGridScreen`: 6 square cards (`DoH`, `DoT`, `DC`, `DNS 53`, `ODoH`, `RDNS`) with colored trait dots, 2-col (`<480px`) / 3-col (`>=480px`) grid, active border highlight, and `fast / private / secure / anonymous` legend.
- [x] **Stats** (`SummaryStatisticsScreen.kt.txt`, `SummaryFilterSheetContent.kt.txt`, `strings.xml.txt`)
  - Replaced invented `Stats` top bar, `"Open logs →"` shortcut, single donut card, and hardcoded country percentages.
  - Exact `RETHINK` / `RETHINK α` header (`0.5` alpha) + `"Detect and block network security threats"`, joined `List | Insights` 32px icon buttons (`ic_view_list` / `ic_view_chart`), Filter button with red oval badge count, centered joined 3-segment time bar (`1 hr | 24 hr | 7 day`, defaulting to `1 hr`).
  - `TrafficUsage` card (`16dp` radius, `1dp` accent border): 3 divider-separated KPI columns (`Unmetered | Metered | Overall`) in Insights mode; stacked progress bar + 3 `18px` circle legend rows in List mode.
  - Exact 11 sections in `summarySectionOrder` gated by active filters + `dnsActive` / `firewallActive`, with `Close All` confirmation dialog on `Top Active Connections` and `Show All` buttons.
  - Insights mode uses `96px` stepped-alpha donuts + `3px` progress bars; List mode renders compact rows.
  - `SummaryStatsFilterSheet` matches `SummaryFilterSheetContent.kt.txt` (`Filter sections`, `select all`, flow chips for Apps/Countries/Providers/Blocklists/Domains/IPs, full-width `Apply`) synced directly with `SummaryStatsScreen`.

## Known Gaps Within Audited Screens
- Stats `Most Contacted Countries` Insights mode omits the Android `AppCountryMap` vector world map rather than inventing an inaccurate map silhouette.
- Stats provider/country names are derived locally from sample event hostnames/IPs (no GeoIP/ASN database in browser).
- Six extra DNS UI toggles (`Use in-app downloader`, `Prompt on blocklist updates`, `Advanced DNS filtering`, `Show website icon`, `Use System DNS for undelegated domains`, `Use System DNS on captive portals`, `DNS for bypass`) persist locally via `localStorage` and reset via DNS Restore Defaults, rather than being stored inside `scenarios.json`.
- Native Android system fonts, dynamic Material You wallpaper theming, spring physics, and ripple animations are approximated with standard web CSS/Tailwind.
- `DnsDetailScreen` still accepts optional `tab` in its route type for backwards compatibility with callers, though it always renders the single authoritative `DnsSettingsScreen` layout.

## Screens Not Yet Audited Against Authoritative Android Source
These screens exist and work from the initial replica pass, but have **not** yet gone through this line-by-line Android Kotlin/XML fidelity audit:
- [ ] `Apps` (`AppListScreen`, `AppInfoScreen`, `AppRuleSheet`)
- [ ] `Firewall` (`FirewallSettingsScreen`, `UniversalFirewallScreen`, `CustomRulesScreen`, `RulesImportSheet`)
- [ ] `Proxy` & `WireGuard` (`ProxySettingsScreen`, `CustomProxyListScreen`, `CustomProxyEditorScreen`, `OrbotBottomSheet`, `WgMainScreen`, `WgDetailScreen`, `WgEditorScreen`, `WgIncludeAppsScreen`)
- [ ] `Network` & `Settings` (`TunnelSettingsScreen`, `AntiCensorshipScreen`, `MiscSettingsScreen`, `AdvancedSettingsScreen`, `AutomationScreen`, `PingTestScreen`, `ConnectionCheckScreen`, backup/bug/pcap sheets)
- [ ] `Logs` & `DetailedStats` (`DetailedStatsScreen`, `NetworkLogsScreen`, `ConnTrackerBottomSheet`, `ConsoleLogsScreen`, `EventsScreen`)
- [ ] `RPN & Billing` (`RethinkPlusScreen`, `ServerSelectionScreen`, `RpnConfigDetailScreen`, `RpnBypassAppsScreen`, `RpnRemoteServiceScreen`, `RpnManagePurchaseScreen`, `PurchaseHistoryScreen`, `ServerOrderHistoryScreen`, `CheckoutScreen`, recovery/conflict/exclude sheets)
- [ ] `About` & `Utilities` (`AboutScreen`, `WelcomeScreen`, `PauseScreen`, `AlertsScreen`, `AppLockScreen`, `SupportScreen`, `TcpProxyScreen`, `BubbleScreen`, `RethinkBasicConfigScreen`, `TourOverlay`)

## Unresolved / Simulated-External Controls
- External URLs, VPN tunnel, Always-on VPN settings, battery optimization, biometrics, automation intents, backup/restore, PCAP capture, QR scan, file import, Ping test, and Rethink+ billing are strictly local simulations with no network calls or device actions.
- Language switcher updates the displayed language label only (copy remains English).

## Verification Notes
- All 95 icon names referenced across `src/` match entries in `src/components/iconData.ts` (122 total extracted icons; 0 missing).
- `/reference/` directory left untouched; no `.kt.txt`/`.xml.txt` files bundled into the app.
- Build and TypeScript check status: verified via co-executed `compile_applet` and `lint_applet` at the end of this pass.
