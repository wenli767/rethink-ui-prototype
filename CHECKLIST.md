# RethinkDNS React Replica — Checklist

This checklist tracks visual and behavioral fidelity against the **26 Android captures** in [`reference/captures/README.md`](reference/captures/README.md) and the authoritative Kotlin/XML sources under `/reference/`.

## Status Summary
- All 26 Android captures inspected as visual baseline (no screenshots, privacy masks, or Android system bars rendered in the app).
- Dark palette tokens, `18px` grouped cards with inset dividers, M3 `52×32px` switches, `RETHINK` spaced wordmark, and screen layouts aligned to the captures while preserving real interactive components, fictional local fixture data, and simulated actions.
- All **95 icon names** used across `src/` match entries in `src/components/iconData.ts` (**122 extracted SVG icons; 0 missing**).
- **Waiting for user approval before any redesign.**

## Hidden Simulation Controls
- Press **Alt+D** (or **Ctrl+Shift+D**) or **hold the Home uptime text for 1 second** to open the simulation drawer.
- Includes all 26 scenarios from `/src/data/scenarios.json`, Reset, theme/font-scale toggles, network/DNS/handshake/permission toggles, system flags, and repeatable **"Simulate lookup (Reader → ads.example)"**.
- No visible demo toolbar in normal usage.

## 26-Capture Visual Comparison Table

Note: Captures show phone-width dark-theme Android UI. Preview comparison targets `390–430px` mobile viewport width; masked user details, real app/account data, and Android system bars are intentionally omitted and replaced with fictional local fixtures.

| Capture | Screen / State | Preview Width | Changes Applied & Differences | Interaction Status |
|---|---|---|---|---|
| `home-allowed.webp` | Home — running, Allowed selected | 390–430px | Added spaced `RETHINK` wordmark, bold `PROTECTED WITH RPN` / `NOT PROTECTED`, `ActivityHeatmap` `96px` `24×6` dot grid, separate rounded `Allowed` / `Blocked` pills with `1.5px` active border. Uses fixture counts instead of real traffic. | Simulated / interactive |
| `home-allowed-alt.webp` | Home — running, Logs Activity page | 390–430px | Single big total + inline `• ALLOWED` / `• BLOCKED` legend + `24h 18h 12h 6h now` bottom axis; horizontal pointer swipe between Logs pages. | Simulated / interactive |
| `home-blocked.webp` | Home — running, Blocked selected | 390–430px | Pink `--accent-bad` heatmap dots & active `Blocked` pill border; Assist card shows pink `Blocked` label when recent blocks exist. | Simulated / interactive |
| `home-stopped.webp` | Home — stopped | 390–430px | Shows `NOT PROTECTED` and hides Logs card (`disableLogsCard`). Differs from native notification/VPN prompt (simulated dialog). | Simulated / interactive |
| `home-paused.webp` | `PauseScreen` — paused countdown | 390–430px | No bottom nav; centered `RETHINK` + `taking a nap...`, bold white `PAUSED`, `64px` blue monospace countdown, 3 filled white circle buttons (`−`, larger `■`, `+`), `Resume now` button, firewall note text. | Simulated / interactive |
| `home-mode.webp` | `HomeModeSheet` | 390–430px | Centered `Choose mode` + refresh icon, circle-slash warning with underlined `edit proxy settings`, 3 radio rows with colored left icons (green globe `DNS (battery saver)`, amber cloud `Firewall`, pink shield `DNS and Firewall (default)`). | Simulated / interactive |
| `home-interval.webp` | `LogIntervalSheet` | 390–430px | Date range label, joined pill-ended `10 min \| 1 hr \| 24 hr` bar, two equal cyan-bordered summary boxes (`ALLOWED` / `BLOCKED`), expandable app rows with down chevron. | Simulated / interactive |
| `blocked-apps.webp` | `FirewallAssistSheet` — Apps tab | 390–430px | Rounded icon square + bold `Recently Blocked` + refresh, joined pill `Apps (N) \| Domains (N)`, green-tinted `Allow (15 min)` and `Trust` pill buttons. Uses fictional app fixtures. | Simulated / interactive |
| `blocked-domains.webp` | `FirewallAssistSheet` — Domains tab | 390–430px | Same header/tabs plus `Filter domains or apps` search box and green-tinted `Allow (15 min)` / `Trust` actions. Masked domains replaced by fixture `.example` hosts. | Simulated / interactive |
| `configure.webp` | Configure tab | 390–430px | `RETHINK` wordmark, `18px` grouped cards with `56px` inset `1px` dividers (`var(--divider)`), M3 switches, `56px` group labels, debug-gated `Advanced`. | Simulated / interactive |
| `dns.webp` | `DnsDetailScreen` | 390–430px | `18px` cards with `12px` horizontal margin, pink `Disabled` (or green `N enabled`) under `On-device blocklists`, verbatim Android labels and extracted icons, protocol grid route. | Simulated / interactive |
| `dns-blocklists.webp` | `BlocklistsScreen` | 390–430px | Centered pill `Simple \| Advanced` selector, pink `Security` & `Privacy` headings, individual `16px` cards with `5px` left green/amber color strip & square checkboxes, fixed `Discard` / `Apply (RDNS Plus)` footer. | Simulated / interactive |
| `stats.webp` | `SummaryStatsScreen` | 390–430px | Defaults to `Insights` mode, pill-ended `List \| Insights` and `1 hr \| 24 hr \| 7 day` toggles, green-tinted `Show All` pills, 11 sections with stepped-alpha donuts. **Gap:** omits `AppCountryMap` vector world map (no fake map silhouette invented). | Simulated / interactive |
| `apps.webp` | `AppListScreen` | 390–430px | Pill search bar (`Search apps by uid, name`) with inline refresh & filter icons, horizontal chips (`All`, `Allowed`, `Blocked`, etc.), `Showing all apps` underlined status, info + 6-icon toolbar, `16px` individual app cards with paired bordered Wi-Fi & mobile signal buttons. Fictional app names/icons. | Simulated / interactive |
| `firewall.webp` | `FirewallSettingsScreen` | 390–430px | Separate blue `Universal` and `Per App` headings, `18px` cards with `56px` inset divider (`Universal firewall rules`, `IP & Port rules`, `Per app IP / Domain rules`), icons left, chevrons right. | Simulated / interactive |
| `firewall-universal.webp` | `UniversalFirewallScreen` | 390–430px | Unboxed rule list (no outer card), `Universal` heading + description, leading icons, right M3 switches, `• N >` counter rows, `3px` blue bottom bar on active rules. | Simulated / interactive |
| `proxy.webp` | `ProxySettingsScreen` | 390–430px | Separate `RPN` (with refresh icon), `WireGuard`, `Orbot` (down-chevron disclosure), and `Other` (`SOCKS5 Proxy`, `HTTP Proxy` + inset divider) cards; existing `App Routing & Health` card kept below. | Simulated / interactive |
| `anti-censorship.webp` | `AntiCensorshipScreen` | 390–430px | `TECHNIQUE` heading + description, `18px` radio card (`None`, `Auto`, `TCP`, `TCP/TLS`, `Desync`, `Hybrid`) with verbatim descriptions, `STRATEGY` heading + retry mode chips and split offset slider. | Simulated / interactive |
| `logs-network.webp` | `NetworkLogsScreen` | 390–430px | Primary `Network \| DNS` tabs with blue bottom underline + right icon toggle for extra `Rethink`/`WireGuard` filters, pill search bar (`Search apps, IPs, domains`) with inline filter & trash icons, full-width stacked divider rows with down chevron and red dot for blocked rows. | Simulated / interactive |
| `network.webp` | `TunnelSettingsScreen` | 390–430px | `Network` heading + right restore icon, top `18px` card with `Stall on network loss`, `Enable network visibility`, `Do not route Private IPs`, and `Do not route carrier IPs` with pink `NEW` pill badge; extra tunnel/diagnostic cards kept below. | Simulated / interactive |
| `settings.webp` | `MiscSettingsScreen` | 390–430px | `General` heading + `18px` card (`Check for app updates`, `Backup & Restore` inline disclosure, `Remember uninstalled apps`, `Firewall Bubble`, `Show provider information` with IPinfo attribution), followed by `Logs`, `Appearance & Language`, `System & Security`, and `Preview Flags`. | Simulated / interactive |
| `rpn-dashboard.webp` | `ServerSelectionScreen` | 390–430px | Green-tinted gradient dot-matrix activity card (`-24H / -12H / now`, account & settings icons), 4 equal shortcut tiles (`Relay`, `Bypass apps`, `Stats`, `Connect`), dashed `Add location` card, pill search + filter circle, alphabetical location rows with star/chevron, floating pink square-stop FAB. Uses fixture server list instead of 123 live locations. | Simulated / interactive |
| `rpn-location.webp` | `RpnConfigDetailScreen` | 390–430px | `Actions` card with two green-tinted pills (`Apps... >`, `Logs >`), `Advanced` card (`Relay`, `Lockdown`, `Always-on`), `Automation` card (`Mobile only (experimental)`, `Wi-Fi only (experimental)`, `(All SSIDs)` input). | Simulated / interactive |
| `rpn-account.webp` | `RpnManagePurchaseScreen` (account state) | 390–430px | Green gradient `CURRENT PLAN` card, `Run test` card, `PLAN DETAILS` card (`Manage Purchase`, `Order History`, `Server order history`, `Restore Defaults`), `CONTACT` card (`Contact Support`), local dolphin graphic. Real account details omitted/simulated. | Simulated / interactive |
| `rpn-purchase.webp` | `RpnManagePurchaseScreen` (purchase state) | 390–430px | Same card structure with channel-gated `Resubscribe` row, local `/assets/dolphin_happy_globe.webp` + `"Leave only ripples."`. Real Google Play billing omitted (local simulation only). | Simulated / interactive |
| `about.webp` | `AboutScreen` | 390–430px | Spaced `RETHINK` wordmark + `"Detect and block network security threats"`, `18px` intro card with verbatim copy + outlined `Manage RPN` button, paired `Telegram` (`help & feedback`) & `Bug report` (`email crash logs`) outlined pill buttons, `App` heading + `Check for app updates`. Tour, welcome & project links kept below. | Simulated / interactive |

## Remaining Known Gaps & Unverified States
- **Omitted world map in Stats:** `Most Contacted Countries` Insights mode omits Android's `AppCountryMap` vector map rather than inventing an inaccurate silhouette.
- **Channel / billing / device masks:** Google Play billing controls, masked user account emails/tokens, live 123-location RPN inventory, real GeoIP/ASN lookups, and Android system bars are intentionally not reproduced.
- **Typography & motion:** Native Android system fonts, Material You wallpaper dynamic theming, spring physics, and ripple shaders are approximated with CSS/Tailwind.
- **Extra local sub-screens not captured in the 26 screenshots** (`AppInfoScreen`, `CustomRulesScreen`, `CustomProxyListScreen`, `CustomProxyEditorScreen`, `WgMainScreen`, `WgDetailScreen`, `WgEditorScreen`, `WgIncludeAppsScreen`, `AdvancedSettingsScreen`, `AutomationScreen`, `PingTestScreen`, `ConnectionCheckScreen`, `DetailedStatsScreen`, `ConsoleLogsScreen`, `EventsScreen`, `CheckoutScreen`, `PurchaseHistoryScreen`, `ServerOrderHistoryScreen`, `WelcomeScreen`, `AlertsScreen`, `AppLockScreen`, `SupportScreen`, `TcpProxyScreen`, `BubbleScreen`, `RethinkBasicConfigScreen`) remain functional with simulated local data and shared theme tokens; they are **unverified visually** against captures because no capture exists for them.
- **External actions:** External URLs, VPN tunnel creation, Always-on VPN settings, biometrics, automation intents, backup/restore, PCAP capture, QR scan, file import, Ping probes, and Rethink+ billing are local simulations only.
- **Language switcher:** Updates the displayed label only (copy remains English).

## Verification Notes
- All 95 icon names referenced across `src/` match entries in `src/components/iconData.ts` (122 total extracted icons; 0 missing).
- `/reference/` directory left untouched; no `.kt.txt`/`.xml.txt` files bundled into the app.
- Build and lint verified via co-executed `compile_applet` and `lint_applet`.
