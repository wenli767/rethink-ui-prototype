# RethinkDNS React Replica — Checklist

This checklist tracks implemented screens, overlays, interactive flows, hidden simulation controls, and verification status against `/reference/screens.md`, `/reference/appearance.md`, and `/reference/simulation.md`.

## Visual Comparison Status
- **Status: Source-only / visually unverified against a live Android capture.**
- Colors, spacing, typography, card radii, bottom navigation bar (`64×32` pill indicator), and 115 vector SVG icons were derived directly from `/reference/android/.../*.xml.txt` and `appearance.md`.
- Local drawable bitmaps (`ic_launcher.png`, `dns_icon.png`, `orbot_*.png`, `shield_green.png`, `dolphin_*.webp`) were copied from `/reference/` into `/public/assets/`. No generated images or external URLs are used.

## Hidden Simulation Controls
- Press **Alt+D** (or **Ctrl+Shift+D** fallback) or **hold the Home uptime text for 1 second** to open the simulation drawer.
- Includes all 26 scenarios from `/src/data/scenarios.json`, Reset, appearance toggles (`dark` / `light` / `black`, font scale), network/DNS/handshake/permission toggles, system flags, and the repeatable **"Simulate lookup (Reader → ads.example)"** action.
- No visible demo toolbar or branding hero is displayed in normal app usage.

## Root Tabs & Chrome
- [x] Bottom navigation bar (`Home`, `Stats`, `RPN`, `Configure`, `About`) — always-visible 12px labels, pill indicator
- [x] `Home` (compact `<600px` and wide `>=600px` layouts, live uptime ticker, animated rotating border on START button with reduced-motion fallback)
- [x] `Stats` (`SummaryStatsScreen` with period filter, DonutChart, top apps/domains/countries)
- [x] `RPN` (alpha gate shows `"coming soon"` toast without switching tab; `none` opens `RethinkPlusScreen`; `valid`/`expired` opens `ServerSelectionScreen`)
- [x] `Configure` (`RETHINK` / `RETHINK α` small-caps heading, 3 grouped cards, debug-gated `Advanced` row)
- [x] `About` (local info, Apache-2.0 notice, guided tour launcher, simulated external links)

## Nested Screens & Flows
- [x] `Apps` (`AppListScreen` with search, network/policy filters) & `AppInfoScreen`
- [x] `Firewall` (`FirewallSettingsScreen`), `UniversalFirewallScreen`, `CustomRulesScreen` (`ALL_RULES` / `APP_SPECIFIC_RULES`), `RulesImportSheet`
- [x] `DNS` (`DnsDetailScreen` with `Configure`/`Providers`/`Blocklists`/`Logs` tabs, app-backed `DNSProxy` gating for `proxyDns` & `preventDnsLeaks`), `DnsProviderListScreen`, `BlocklistsScreen`, `DnsBlocklistSheet`, `DnsRecordTypesSheet`
- [x] `Proxy` (`ProxySettingsScreen` with multi-enabled layers), `CustomProxyListScreen`, `CustomProxyEditorScreen` (draft copy with Save/Cancel + per-app assignment), `OrbotBottomSheet`
- [x] `WireGuard` (`WgMainScreen` with simple/advanced mode-switch disable confirmation dialog, create/file/QR simulated add menu, delete-all confirmation), `WgDetailScreen`, `WgEditorScreen`, `WgIncludeAppsScreen`
- [x] `Network` (`TunnelSettingsScreen`, `AntiCensorshipScreen`, `PingTestScreen`, `ConnectionCheckScreen`)
- [x] `Settings` (`MiscSettingsScreen` with logging toggle, retention, theme, font scale, language label, notifications, biometrics, automation, backup/restore, debug/alpha toggles), `AdvancedSettingsScreen` (debug-only), `AutomationScreen` (grant/cancel/fail rollback simulation)
- [x] `Stats & Logs` (`DetailedStatsScreen`, `NetworkLogsScreen` with `network`/`dns`/`rethink`/`wireguard` tabs & search/decision filters, `ConnTrackerBottomSheet` with scoped allow/block rule creation, `ConsoleLogsScreen`, `EventsScreen`)
- [x] `RPN & Billing (Simulated)` (`RethinkPlusScreen`, `ServerSelectionScreen`, `RpnConfigDetailScreen`, `RpnBypassAppsScreen`, `RpnRemoteServiceScreen`, `RpnManagePurchaseScreen`, `PurchaseHistoryScreen`, `ServerOrderHistoryScreen`, `CheckoutScreen`, `RpnRecoverySheet`, `PurchaseConflictSheet`, `AutoExcludeCountriesSheet`, `ServerSettingsSheet`)
- [x] `Utilities` (`WelcomeScreen`, `PauseScreen` with live countdown, `AlertsScreen`, `AppLockScreen`, `SupportScreen`, `TcpProxyScreen`, `BubbleScreen`, `RethinkBasicConfigScreen`, `TourOverlay`)

## Home Overlays & Conditional Logic
- [x] `HomeModeSheet` — disables all 3 modes when `lockdown` or proxy/RPN enabled (lockdown warning takes precedence)
- [x] `FirewallAssistSheet` — inactive, logs-off, and recent blocks states with scoped allow confirmation
- [x] `LogIntervalSheet` — interval detail breakdown from Home activity heatmap
- [x] Home logs card hidden completely when `logging === false` (re-enabled from Settings)
- [x] Home proxy health columns (`ACTIVE` / `IDLE` / `FAILING` / conditional `STOPPED`) and exact `openHomeProxyRoute()` precedence

## Unresolved / Simulated-External Controls
- External URLs (website, GitHub, FAQ, privacy policy, email support) show a disabled-in-preview toast instead of opening external pages.
- VPN tunnel, Always-on VPN settings, battery optimization, biometric prompt, automation intents, backup/restore, PCAP capture, QR scan, file import, Ping test, and Rethink+ billing are all strictly local simulations with no network calls or device actions.
- Language switcher updates the displayed language label only (copy remains English).
- `appFilterSheet` uses a concise instructional dialog because inline search and policy filter chips are already exposed directly in `AppListScreen`.

## Verification Notes
- `compile_applet` (Vite + TypeScript build) and `lint_applet` (`tsc --noEmit`) passed with zero errors.
- All icon names referenced across `src/` match extracted entries in `src/components/iconData.ts`.
- `/reference/` directory left untouched; no `.kt.txt`/`.xml.txt` reference files imported into the app bundle.
