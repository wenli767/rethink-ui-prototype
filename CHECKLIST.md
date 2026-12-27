# RethinkDNS UI Recreation — Development Checklist

**Next action** — In AI Studio, assess the current screen against its matching Android capture before changing code. The checklist is a progress map, not proof of current correctness. Leave screens that are substantially similar alone; fix only conspicuous visual or important behavioral deficiencies. The sixth Studio pass reports that `npm run build` and `npm run lint` passed; no fresh browser-automation result is available. Do not install extra tooling or produce before-and-after presentations.

[Android source pin](https://github.com/wenli767/rethink-app/tree/c9320978e83d1867ea1e17ab869d61eb3fdfc064) · [Capture guide](reference/captures/README.md) · [Source index](reference/index.md) · [Entry points](reference/screens.md)

Start with the corresponding capture and copied handler/layout. Resolve missing symbols only in the pinned source. Real components and fictional local state only. Keep main and reference/ unchanged. Use website release, English dark compact first. Capture builds are unknown. Distinguish channel gating from unverified paths.

## Verification workflow

In AI Studio, run `npm run build` and `npm run lint`, then use the existing preview to inspect major screens and exercise important interactions. Compare the preview with the matching Android captures as needed; no before-and-after presentation is required. `tests/fidelity.cjs` is optional: `package.json` does not include Playwright or Chromium. Run it only if those tools are already available in the workspace. Do not install additional browser infrastructure or add project dependencies solely to run this suite. If unavailable, record that limitation and continue with the Studio preview. Keep temporary captures outside the application build and never bundle reference images. A previous unrendered audit from main is superseded, including the claim that Pause should stop protection.

## Screen assessment protocol

The checklist records prior work; it does not establish that the current implementation still passes. Before changing a screen, assess the actual current React preview against its matching Android capture:

1. Identify the correct capture and the state it represents using [captures/README.md](reference/captures/README.md). Select the matching fixture with the hidden simulation controls (Alt+D, Ctrl+Shift+D, or the one-second Home uptime hold), then navigate to the existing screen.
2. Open and inspect the actual Android image and the current Studio preview at a comparable phone viewport, theme and app state. Do not infer appearance from filenames, source dimensions or an earlier checklist note.
3. Judge the overall composition, hierarchy, card/section order, proportions, density, dominant colors, typography scale, icons and navigation. The question is whether it immediately reads as the same Rethink screen, not whether every pixel matches.
4. Classify the current screen:
   - **Substantially similar:** no conspicuous structural or visual mismatch; leave it unchanged and continue.
   - **Materially deficient:** a missing/invented/misplaced element or a clearly different composition, hierarchy, proportions, density, color balance or typography; correct the meaningful differences.
   - **Blocked:** the matching capture, fixture/state or preview cannot be inspected; record exactly what is missing and do not guess.
5. Check the important controls against the relevant pinned Android handler. A visual pass does not imply a behavior pass, and a successful build does not establish either.

Do not create before-and-after images or a visual-diff report. The comparison is an internal decision aid. A representative capture is sufficient when it establishes the screen's overall layout; inspect additional captures only for materially different states or unresolved conditions. Move on once the screen is substantially similar and its important interactions work. Do not repeat completed work solely to fill out a checklist.

## Evidence

Use a representative phone preview around 390 × 780 CSS pixels at default font scale, excluding Android system bars. Compare masked areas using fictional values. Appearance and behavior are independent. **Visual acceptance means substantially the same overall screen**, including composition, hierarchy, card order, proportions, density, dominant colors, typography scale, icons and navigation. Pixel-perfect matching is not required. Minor alignment, spacing, antialiasing, native font and icon-rendering differences are acceptable when they do not materially change the impression. Fix conspicuous differences and missing, extra or misplaced elements first; stop polishing once the screen looks convincingly like Rethink. No before-and-after presentation is required. Historical status labels in earlier passes describe what was recorded at that time; they are not automatic acceptance of the current workspace. For the current pass use: **Substantially similar** = the current preview was inspected against the matching capture and has no conspicuous mismatch; **Materially deficient** = a meaningful visual or behavior issue remains; **Blocked** = the matching reference or state could not be inspected; **Behavior checked** = important controls were exercised against the source handlers. Keep material failures open and check important conditional controls.

| State and reference | Appearance | Behavior tested in Chromium | Outstanding |
|---|---|---|---|
| capturedHome → home-allowed, home-blocked | Audited against both. Matched card grid, wordmark, single line rule, labels, Apps visibility and action positions. Different event intensities and fictional values. | Verified HomeScreenFragment.getProxyStatus counts 1/1/0/0, changing mx to failing yields 1/0/1/0 and failing detail. Reload fixture restores original. Blocked switches chart. | Check timer-driven pager, series and top apps, wide layout. |
| Home → Pause, home-paused | Audited. Centered timer, three controls and simulated firewall count. Note is masked on device. | Verified PauseActivity center resumes to protected Home, +60/−60s, 200ms hold repeat, release, expiry and noTunnel failure. Missing constant resolved in upstream service/PauseTimer.kt. | Check cancellation and boundary gestures. |
| running → STOP, home-stopped | Audited. Visible START, muted cards, no chart. | Verified HomeScreenFragment.handleAlwaysOnVpn immediate normal stop and restart, lockdown cancellation, other VPN conflict, local denial, consent cancellation and retry. | OS prompts simulated, verify battery and settings branches. |
| Apps → Reader → Back | Blocked for detail image. | Verified app list retains Reader search and scroll after opening Music. HomeScreenActivity Back from Configure and exit/reopen passed. | Verify selection, sorting, filters and draft rollback. |

## Second pass

Built and ran the same offline test in capturedHome for all 26 named renders. This is a coverage record. No whole screen passes on render alone. Compared compact frames at equal width, accounting for system bars. Tall originals need a separate full scroll comparison.

| State and reference | Appearance | Behavior in Chromium | Outstanding |
|---|---|---|---|
| home-allowed-alt | Audited. Reuses the first event pattern. | Audited. | Vary activity and card data independently. |
| home-mode | Audited. Correct sheet location, differences in label size and wrapping. | Verified HomeScreenFragment proxy restriction. Three modes disabled. | Test edit link and unrestricted branch. |
| home-interval | Audited. Compared range control and counters. | Verified chart tap, expand, collapse and period changes. | Check bucket boundaries and time labels. |
| blocked-apps | Audited. Rows masked. | Verified FirewallAssistBottomSheet temporary allow and revoke leave durable rules intact. | Exercise timed expiry. |
| blocked-domains | Audited. Rows masked. | Verified search, Trust adds a rule and Undo removes it. | Check remaining exceptions and filters. |
| configure | Audited. Heading and cards compared. | Verified eight entry points open and Back returns to Configure. | Compare end of scroll. |
| apps | Audited. Chips too compact. | Verified entry and return. | Draft rollback, bulk actions, per-app changes. |
| firewall | Audited. Description wraps too early. | Verified Universal entry and return. | IP and domain editors. |
| firewall-universal | Audited. Icon and line differences. | Implemented positive counter → filtered network logs per UniversalFirewallSettingsActivity.startActivity, not the app list suggested in notes. | Test counter and permission branches. |
| dns | Audited. Denser than capture. | Verified entry to on-device lists and return. | Provider changes and custom records. |
| dns-blocklists | Audited. Group markers too bright. | Screenshot path corrected to Rethink DNS → Add server (remote/RDNS Plus); separate On-device editor and footer retained. Playwright coverage added but not rerun. | Recheck both editors, advanced tags, draft rollback and apply. |
| proxy | Audited. Extra spacing needed. | Orbot install, no-tunnel, app inclusion, HTTP/SOCKS5/Both/None, stop dialog and Proxy Lockdown paths implemented; custom proxy forwarder selection now respects lockdown. Playwright coverage added but not rerun. | Verify browser flow; continue WireGuard, SOCKS5/HTTP editing and conflicts. |
| network | Audited. Paragraphs wrap too tightly. | Verified entry and return only. | Reset scope and dependencies. |
| anti-censorship | Audited. Option heights compared. | Replaced placeholder controls with source-defined six techniques and three retry choices; defaulting, incompatibility and Proxy Lockdown rules implemented. Playwright coverage added but not rerun. | Verify render and interaction tests; check Android-version gating for Desync. |
| settings | Audited. Text smaller than reference. | Verified entry and return only. | Persistence and restore. |
| logs-network | Audited. Search, tabs and row heights differ. | Verified entry and return only. | Filtered delete and details. |
| stats | Audited. Removed spurious active section for historical events. Map restored from source. | Source review confirms 96 dp donut and 2000:790 country-map ratio; removed extra 8 dp below section headers. DOM assertions added, not rerun. | Verify fresh render, section heights, list mode and detail return positions. |
| rpn-dashboard | Audited. Cards too short. | Verified opening idle Mexico and returning. | Selection and settings. |
| rpn-location | Audited. Masked upper area missing. | Verified entry only. | Advanced state and SSIDs. |
| rpn-account | Audited. Compared plan card, actions and footer. | Verified Manage Purchase opens, website omits Play. Run test opens Ping Test. | Restore and support. |
| playAccount → rpn-purchase | Audited. Footer alignment differs. | Verified Order History opens server history. Play management simulated only on Play fixture. | Other entitlements. |
| about | Audited. Intro text too small. | Verified tab entry only. | Tour and dialogs. |

## Third pass

The browser rerun below supersedes corresponding earlier findings. Build and all earlier checks passed. Extended frames ending in -full are for scroll inspection, not pixel-equivalence evidence.

| State | Appearance | Behavior verified in Chromium | Next |
|---|---|---|---|
| alternateHome → home-allowed-alt | Audited. Distinct activity density. | Verified named render opens. | Compare full chart window. |
| capturedHome → apps | Audited. Wider chips, still some spacing differences. | AppList filter Back discards draft, user scope applies. Search Chat then bulk Wi-Fi cancellation preserves all apps, Apply changes only Chat, row button reverses it. Alt+Left returns. | Exercise edge Back, sorting, empty and system states. |
| firewall-universal → logs-network | Audited. Rule filtered view lacks a capture. | UniversalFirewallSettingsActivity label off, switch on, positive counter opens scoped query. Cancel retains all logs. Delete leaves unrelated history intact. Empty counter disabled. | Accessibility and other rules. |
| network | Audited. Larger shared row typography. | TunnelSettingsActivity.restoreDefaults cancellation leaves Stall on. Restore resets Stall without clearing preferences. | Compare exact default fields for each flavor. |
| dns-blocklists → Advanced | Simple audited. Advanced appearance blocked. | BlocklistSelectionPresenter shared tag IDs. Select Malware then remove one in Advanced, pack clears. RethinkBlocklistFragment.showApplyChangesDialog Continue and Discard leave lists unchanged. Applying Spam sets only three local tags, reopening and removing via Back → Apply restores original state. | Check all provider flows. Catalog is fictional and partial. |
| proxy → WireGuard | Blocked for profile, include apps and delete dialogs. | WgConfigEditorActivity flow creates a disabled profile, includes Chat, retains it on return, cancels then confirms deletion. | Validate fields, conflict branches and import. |
| stats → countries | Audited. Removed spurious active section for historical events. Map area masked. | SummaryStatisticsScreen → AppCountryMap. Pinned util/WorldMapPaths.kt converted to 167 SVG groups, highlights follow CountryMapView. Render inspected. Country and blocked IP Show All open their own metric and preserve 1h. | Detail layouts blocked. Check list mode, Close All and log links. |

## Fourth pass

Full build and browser run passed. The Android full manifest and full/res/navigation/app_navigation.xml resolve the six root fragments to five tabs including the two RPN branches. The website capture set has unknown provenance. The table records only the executed paths.

| State | Appearance | Behavior verified in Chromium | Open evidence |
|---|---|---|---|
| capturedHome → RPN → Add location | Audited against rpn-dashboard | ServerSelectionFragment.onAddServerTapped focuses search. Relay enables both locations. | Confirm empty, expired and stopped branches. |
| RPN → Mexico → Apps, Logs | rpn-location audited with full-height frame. Masked header and connection data use synthetic values. Actions and Advanced aligned, Automation still lower. | RpnConfigDetailActivity.openAppsDialog launches included apps. Adding Chat turns off catch-all, names one app, US retains separate relay. invokeNetworkLogs opens location-filtered log. | Other assignments, bulk removal, unconfigured servers and Auto conflicts. |
| Mexico → Wi-Fi only → edit | Blocked for RpnSsidDialog. | RpnSsidState and RpnSsidDialog. Cancel leaves list empty. Case-insensitive duplicate blocked. Partial match survives return. Delete confirmation dismissed, reopened and saved. | Permission and device location branches, negative conditions. |
| RPN → Stats | Blocked for sheet. | ServerSelectionFragment.showStatsSheet, RpnStatsBottomSheet.openConnectionLogs. All RPN logs query, Back returns to sheet. Uses 60 min per PULSE_STATS_WINDOW_MS even though caption says 24h. | Empty and error states. |
| Settings → Language | Blocked for picker. | MiscSettingsActivity.getLocaleEntries. 34 locales from full/res/xml/locale_config.xml, Spanish selection persisted. | Only English UI copy implemented. Native dialog geometry unconfirmed. |
| Settings → Automation → DNS | Blocked for editor. | AutomationActivity.parsePackages. Trimmed, de-duplicated and cleared list. Independent WireGuard and DNS toggles persist. DNS warning reopens editor. Reference actions read from full manifest. | Clipboard, other actions and locale layout. No intents executed. |
| Settings → Backup & Restore | Blocked for sheet. | BackupRestoreBottomSheet. Missing file shows failure, cancellation retains state. Include logs saves current history. Restore reverts update preference and returns Home. | Single local snapshot only. Picker, migrations, worker and version outcomes unverified. |
| running → Stats | Blocked for active connections. | Close All → Cancel retains active section. Proceed clears live flags. | Test with concurrent events. |
| capturedHome → blocked-apps, Apps | Audited against existing references. | 15-minute allowance expires. Chromium left-edge swipe from Apps returns to Configure. | Native gestures and animation. |

## Fifth pass — continuation (December 26, 2026)

The following corrections are committed on `fidelity` and verified by fetching the updated files from GitHub. They are **implemented, not browser-verified** until the commands in Next action pass.

| Area | Change |
|---|---|
| DNS blocklists | The Rethink DNS radio now opens a Rethink endpoint list. Its Add server action opens the remote/RDNS Plus blocklist editor. The On-device blocklists row continues to open the local editor, whose footer now says Apply (On-device). The screenshot test now captures the remote route and tests both scopes independently. |
| Anti-censorship | Replaced the placeholder slider/chips with the six Android techniques (None, Auto, TCP, TCP/TLS, Desync, Hybrid) and three retry strategies (None, Auto, Always). Selecting None resets retry to None; incompatible retry choices and Proxy Lockdown restrictions follow the Android handlers. |
| Proxy / Orbot | Removed the invented App Routing & Health section. Orbot now follows the install dialog, tunnel requirement, app inclusion, HTTP/TCP-only/TCP+HTTP/None choices and stop/manual-intervention flow. Proxy Lockdown disables Orbot and blocks custom-proxy forwarder selection without incorrectly blocking per-app inclusion. |
| Statistics | Rechecked the source-backed geometry. Donuts are 96 dp, the country map preserves its 2000:790 aspect ratio, and the React section header's extra bottom spacing was removed. Assertions were added to the browser suite. |

**Verification limitation:** GitHub writes were read back successfully. This session did not have a runnable checkout with the project's Playwright/Chromium dependencies, so no new build, lint or browser result is claimed. The global-lockdown condition is exercised through the `proxyLockdown` fixture; the user-facing Network settings toggle remains in the later Network pass. Existing historical test results remain valid only for the commits on which they were run.

## Sixth pass — source and capture audit (December 26, 2026)

Workspace baseline has no `.git` directory; all fifth-pass files (`src/screens/DnsScreens.tsx`, `src/screens/NetworkAndSettingsScreens.tsx`, `src/screens/ProxyScreens.tsx`, `src/screens/StatsAndLogsScreens.tsx`, `src/components/CountryMap.tsx`, `src/store/blocklists.ts`, `tests/fidelity.cjs`) were inspected directly against `reference/android/` sources and genuine captures under `reference/captures/`.

| Area | Source / capture compared | Finding & change | Verification |
|---|---|---|---|
| Proxy / Orbot | `proxy.webp`, `ProxySettingsState.kt`, `ProxySettingsActivity.kt`, `OrbotBottomSheet.kt`, `NetworkSheetContent.kt`, `strings.xml` | Row titles were `"WireGuard"` and `"Orbot"` instead of `"Setup WireGuard"` and `"Setup Orbot"` (which also broke `tests/fidelity.cjs` line 294). Restored both exact titles. Moved `OrbotBottomSheet` radio indicators to the right side of each row to match `NetworkSheetContent.kt`. Confirmed install dialog, tunnel check, app inclusion, Proxy Lockdown, and stop dialog flows match `OrbotBottomSheet.kt`. | Build & lint passed; browser suite not run. |
| Statistics | `stats.webp`, `SummaryStatisticsScreen.kt`, `CountryMap.tsx` | `TrafficUsage` card border and column dividers used `var(--accent)` instead of `var(--text-secondary)` (`R.attr.secondaryTextColor`). Updated both. Moved `gap: 8` inside the country rows container so no extra gap is inserted below `CountryMap`. Confirmed `96px` donut, `2000:790` map viewBox with 167 `<g>` groups, and `20px / 0px` section header padding. | Build & lint passed; browser suite not run. |
| Anti-censorship | `anti-censorship.webp`, `AntiCensorshipActivity.kt`, `AntiCensorshipContent.kt` | Description padding was `10px` horizontal instead of `20px` (`padding(horizontal = 10.dp).padding(10.dp)`). Updated to `20px` horizontal and switched heading casing to uppercase to match `anti-censorship.webp`. Confirmed all six techniques, three retry strategies, `None` → `never` reset, and `proxyLockdown` guards match `AntiCensorshipActivity.kt`. | Build & lint passed; browser suite not run. |
| DNS & RDNS Plus | `dns.webp`, `dns-blocklists.webp`, `RethinkListFragment.kt`, `RethinkListScreen.kt`, `strings.xml` | Stacked `Sky` and `Max` labels above radio circles in `RethinkBasicConfigScreen` and replaced placeholder subtitle with verbatim `rethink_sky_desc` / `rethink_max_desc`. Allowed `ReactNode` descriptions in `DnsSettingRow` and `SettingsRow` to italicize *Download Manager* and *three* on `dns.webp`. Confirmed separate `remote` (`Apply (RDNS Plus)`) and `local` (`Apply (On-device)`) editors and `Save Changes` Back dialog. | Build & lint passed; browser suite not run. |
| Network | `network.webp` | Italicized *Airplane Mode.*, corrected `"to make on-device connections"` to `"on-demand"`, and changed the `NEW` badge radius from pill to `4px`. | Build & lint passed; browser suite not run. |
| Configure / Settings / About | `configure.webp`, `settings.webp`, `about.webp` | Spot-checked `ConfigureScreen.tsx` against `configure.webp`; headings, titles, descriptions, icons, dividers, and chevrons match. Remaining queue items (`apps`, `firewall`, `firewall-universal`, `logs-network`, `rpn-dashboard`, `rpn-location`, `rpn-account`, `rpn-purchase`, `about`) should be checked in the AI Studio preview; Playwright captures are optional. | Build & lint passed; browser comparison pending. |

**Historical verification note (sixth pass):** Playwright and Chromium were not installed in that workspace, so the browser suite and fresh rendered screenshot comparisons were not run during that pass. This is a historical limitation, not a requirement to install browser tooling; use the AI Studio preview for subsequent visual and interaction checks.

## Seventh pass — practical visual acceptance

This pass supersedes any earlier wording that implied pixel-perfect matching, mandatory one-render-per-capture evidence, or a requirement to produce before-and-after presentations. The target is a convincing recreation of Rethink's overall UI, not exact reproduction of every rendered pixel.

Use Android screenshots as visual references and Android source as the authority for behavior and conditional UI. Compare the current preview internally as needed. Prioritize large differences in composition, hierarchy, card order, proportions, density, color balance, typography scale, icons and navigation. Accept minor spacing, alignment, antialiasing, font and icon-rendering differences. Do not spend time polishing details that do not materially change the overall impression.

No before-and-after image set or detailed visual-diff report is required. Record only meaningful corrections, important behavior checks and unresolved material mismatches. Move on when a screen is recognizably and substantially similar; do not hold the whole project for tiny cosmetic differences.

## Remaining queue

| Order | Flow and priority checks | Capture names without .webp |
|---|---|---|
| 1 | Calibrate Home, tab bar and Pause. Resume must return to protected Home. Run the three early checks above, including Apps restoration. | home-allowed, home-paused |
| 2 | Finish Home and Configure. Check blocked activity, start and stop, permissions, lockdown, mode restrictions, chart drill-down, exceptions and root Back. | home-allowed-alt, home-blocked, home-stopped, home-mode, home-interval, blocked-apps, blocked-domains, configure |
| 3 | Apps and firewall. Check filtering, app details, Wi-Fi and mobile rules, exceptions, imports and row versus switch behavior. | apps, firewall, firewall-universal |
| 4 | DNS. Follow provider selection, custom entries, record types and blocklist edits through Apply and Discard. | dns, dns-blocklists |
| 5 | Proxies. Follow WireGuard creation, detail, app assignment, conflicts, Orbot, HTTP and SOCKS5. | proxy |
| 6 | Network and preferences. Check dependent settings, diagnostics, automation, backup, restore, cancellation and failure. | network, anti-censorship, settings |
| 7 | Stats and logs. Verify the restored country map in the preview. Exercise filters, list views, detail sheets, log links and return positions. | stats, logs-network |
| 8 | RPN and remaining paths. Check channel and entitlement branches, location, account, purchase simulation, onboarding, About, alerts and app lock. | rpn-dashboard, rpn-location, rpn-account, rpn-purchase, about |


At each checkpoint, preserve working code, exercise the important affected interactions and update the checklist with material gaps. Cover every major screen and materially different state; group closely related captures when one representative preview is sufficient. Full acceptance requires the app to look substantially like Rethink across its major screens, with no conspicuous structural or visual mismatches, and for the important navigation and controls to behave correctly. A clean build is required; automated browser tests are useful when already available, but installing extra infrastructure or achieving pixel-perfect diffs is not. Missing reference evidence remains blocked. No redesign or automatic merge.

Known gaps carried forward from main include unverified secondary screens, fonts and native motion differences, locale copy, simulated account, device and external effects. Preserve prior evidence in Git history.

## Eighth pass — Studio preview screen-by-screen assessment (December 26, 2026)

All 26 Android captures under `reference/captures/` were independently rendered and inspected side-by-side against the live Studio preview (`http://localhost:3000`, `390×780` phone viewport) under the Seventh-pass screen-assessment protocol, without adding dependencies or browser infrastructure.

| Queue / Screens | Classification | Findings & Changes | Behavior Checked |
|---|---|---|---|
| 1. Home & Pause (`home-allowed`, `home-paused`) | **Substantially similar** | Wordmark, status/uptime, 2-tier card grid, RPN health bars, dot heatmap, Apps card, Pause/STOP/Arrow bar, bottom nav, and centered Pause countdown + 3 controls + note match. Minor font width causes `STOPPED` ellipsis in `home-allowed`; left unchanged. | Verified Pause/Resume, wide (`720×800`) layout with zero horizontal overflow. |
| 2. Home overlays & Configure (`home-allowed-alt`, `home-blocked`, `home-stopped`, `home-mode`, `home-interval`, `blocked-apps`, `blocked-domains`, `configure`) | **Substantially similar** | All 8 screens match hierarchy, card order, colors, and controls (pink blocked series, muted stopped layout, Choose mode disabled options & warning, interval breakdown, Recently Blocked Apps/Domains sheets, Configure 3 grouped cards). | Verified all 6 Home proxy routing branches (`rpnPlusWireGuard`, `rpnOnly`, `running`, `expired`, `combinedProxy`, `inactiveProxy`), `debug` Advanced row. |
| 3. Apps & Firewall (`apps`, `firewall`, `firewall-universal`) | **Substantially similar** | Apps search/chips/toolbar/cards, Firewall Universal/Per App cards, and Universal unboxed rules + active blue progress bar match captures. | Verified `AppInfo` detail navigation and `APP_SPECIFIC_RULES` vs `ALL_RULES` scope distinction in `CustomRulesScreen`. |
| 4. DNS (`dns`, `dns-blocklists`) | **Substantially similar** | Global radios, RDNS footer, Rules/Filtering cards, italicized descriptions, Simple/Advanced blocklist strips and fixed Discard/Apply footer match captures. | Verified app-backed `Orbot DNS Proxy` disables both `Never proxy DNS` and `Prevent DNS leaks` until proxy apps are excluded. |
| 5. Proxy (`proxy`) | **Substantially similar** | RPN, WireGuard (`Setup WireGuard`), Orbot (`Setup Orbot` with downward disclosure), and Other (`SOCKS5 Proxy`, `HTTP Proxy`) match `proxy.webp`. | Verified WireGuard one-WG vs general conflict confirmation dialog and Cancel rollback (`singleActive`). |
| 6. Network, Anti-censorship & Settings (`network`, `anti-censorship`, `settings`) | **Materially deficient → Fixed** (`anti-censorship`); **Substantially similar** (`network`, `settings`) | `AntiCensorshipScreen` headings (`TECHNIQUE`, `STRATEGY`) rendered white because `--accent-good` was undefined in `src/index.css`. Updated headings to `var(--accent)` (cyan) to match `anti-censorship.webp`, and defined `--accent-good` across dark/light/black themes for status readouts. | Verified `network` and `settings` layouts against captures; verified updated `anti-censorship` preview render. |
| 7. Stats & Logs (`stats`, `logs-network`) | **Materially deficient → Fixed** (`logs-network`); **Substantially similar** (`stats`) | `NetworkLogsScreen` hid the top-right Android console-logs icon button with `sr-only`. Made the circular cyan Android icon button visible to match `logs-network.webp` and wired it to `consoleLogs` per `NetworkLogsActivity.kt.txt`. | Verified `ConsoleLogsScreen` opens from the top-right icon button; re-verified `logs-network` preview render and `stats` donuts/country map. |
| 8. RPN & About (`rpn-dashboard`, `rpn-location`, `rpn-account`, `rpn-purchase`, `about`) | **Substantially similar** | Green RPN banner/heatmap, 4 shortcuts, location tiles, dashed Add location, search, FAB, location detail actions/switches, plan card, Play/Website purchase actions, dolphin graphic, and About card/buttons match captures. | Verified `running` (unentitled offer), `expired` (dashboard access), `alpha` (coming-soon toast), and `About` guided tour. |
| Uncaptured sub-screens & native OS flows | **Blocked (for visual reference)** | No Android captures exist for `AppInfo`, `CustomRules`, `WgMain`/`WgConfigDetail`, `ConsoleLogs`, `PingTest`, `ConnectionCheck`, `Automation`, `BackupRestoreBottomSheet`, `RpnSsidDialog`, `RpnStatsBottomSheet`, `AppLock`, `Alerts`, `Welcome`, or light/black themes; behavior checked via source handlers. | Core navigation/handlers verified; native OS dialogs, real Play checkout, and external intents remain simulated. |

**Tooling note:** `tests/fidelity.cjs` was not run because `playwright` is absent from `package.json` (no extra dependencies installed). Visual and behavioral checks were executed directly against the Studio preview (`http://localhost:3000`), and `npm run build` + `npm run lint` pass after final edits.


