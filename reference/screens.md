# Screen and action map

Pair each state with the [capture guide](captures/README.md) for appearance. Use the Android handlers below for behavior, including states the screenshots do not show.

Follow this order for implementation. Use [index.md](index.md) to find files under android/app/src/main/java/com/celzero/bravedns/ui/. Names below omit .kt.txt. The original view resources remain in android/app/src/main/res/ and android/app/src/full/res/. Inspect the activity, handler and composable together. Follow each nested control into the actual sheet, editor or destination. Keep partial paths on the checklist. A simulated external action is permitted. An unexplored Android destination is not a completed simulation.

## 1. Shell, Home and Configure

Read HomeScreenActivity (handleOnBackPressed, isRpnEntitled and setupNavigationItemSelectedListener), compose/chrome/HomeChrome, main/res/menu/bottom_nav_menu.xml.txt and full/res/navigation/app_navigation.xml.txt. See [appearance.md](appearance.md) for dimensions.

* Menu order is Home, Stats, RPN, Configure, About. Tap a different root to select it. Do not accumulate tab history. Back dismisses the current dismissible overlay first. Nested screens return to their caller, respecting explicit finish and replacement behavior. From any other root Back selects Home, even if another tab was previously selected. From Home simulate leaving the app within the preview. Do not navigate the host browser away.
* RPN tab in an alpha build shows the coming-soon toast without changing destination. Otherwise a valid OR expired subscription opens the dashboard (ServerSelectionFragment) with RPN selected. No entitlement opens the website RethinkPlusFragment. This test differs from tapping Home’s proxy card.
* Read fragment/HomeScreenFragment, compose/home/HomePresentation, HomeContent and HomeDialogs. Use the named methods below for state transitions. All permissions, settings redirects and account results are simulated.

| Home action | Condition and result |
|---|---|
| Status / uptime | Status opens Rethink app details only if the app can block itself. Uptime follows service state. The long hold for simulation is a preview-only override. |
| START / STOP | Follow handleMainScreenBtnClickEvent and handleAlwaysOnVpn. Temporarily disable repeat taps. Show applicable battery, always-on, lockdown and permission prompts. Cancel or denial must not start the tunnel. Confirmed stop clears live readings. |
| Pause | handlePause checks hasTunnel. False shows hsf_pause_vpn_failure and stays home. True enters PauseActivity and finishes the source activity. Simulate countdown, resume and stop per PauseActivity. |
| Down arrow | HomeScreenSettingBottomSheet. Disable all three mode choices under Android lockdown, otherwise when a proxy is enabled or RPN active. Use the matching explanation, with lockdown taking precedence. Restore interactive options after restrictions clear. |
| DNS / Apps | DNS opens DnsDetailActivity → DnsSettingsFragment. Apps opens AppListActivity in every mode. Keep the off-state presentation when a domain is disabled. |
| Assist | FirewallAssistBottomSheet. Inactive placeholder when stopped, logging hint when logs are off, otherwise recent blocks. Use the original scope and confirmation for an exception. |
| Rules | Page through universal firewall, IP and domain counts. Follow actual pager handlers. Dim when firewall is inactive. Do not attach invented shortcuts. |
| Logs | With service running and logs enabled show activity, top apps and traffic if firewall is active. In DNS-only show activity and traffic. Allowed/Blocked changes counts and ranking. Grid cell opens LogActivityIntervalBottomSheet. Card or page opens NetworkLogsActivity on Network. Show page dots temporarily for 3 seconds on active multi-page content. |
| Logs disabled | disableLogsCard hides the parent card and pager. Respect effective parent visibility even if an inner Enable flag is set. Toggle logging via Settings. Enabling while stopped changes the preference only. Restore live content after start. |

### Proxy routes

Use HomeScreenFragment’s fhsCardProxyLl listener. Here owned means active RPN or a valid subscription. Expired alone does not qualify. Test each branch after edits, not just at initial load.

| Fixture | Expected Home proxy tap |
|---|---|
| rpnPlusWireGuard | Combined ProxySettingsActivity |
| rpnOnly or rpnActiveOnly | RPN server selection |
| running or expired | WgMainActivity because WireGuard is enabled without custom SOCKS5 |
| combinedProxy | Combined ProxySettingsActivity |
| inactiveProxy | Combined ProxySettingsActivity |

The inactive summary appears when stopped, DNS-only, or with no proxy and no active, valid or expired RPN. For health columns use updateProxyHealthCounts and isStoppedSlotVisible. Show Stopped only with active RPN, valid subscription, or positive stopped WG count. That count is zero when no WG is active, otherwise max(0, mappings minus active WG). Compare running and singleActive. Do not equate active with passing traffic.

### Configure

Read fragment/ConfigureFragment and compose/settings/SettingsMenus. Use original resource descriptions. The website release shows eight rows. Debug adds Advanced. Alpha changes the title. These flags are independent.

| Group in displayed order | Row → entry |
|---|---|
| Protection & Routing | DNS → DnsDetailActivity · Firewall → FirewallActivity · Proxy → ProxySettingsActivity · Anti-censorship → AntiCensorshipActivity |
| Apps & Activity | Apps → AppListActivity · Logs → NetworkLogsActivity |
| System | Network → TunnelSettingsActivity · Settings → MiscSettingsActivity · Advanced → AdvancedSettingActivity only if debug is true |

## 2. Apps and firewall

* Apps → AppListActivity and FirewallAppFilterBottomSheet. Preserve search, sorting, network choices and scope filters. Select an app → AppInfoActivity. Inspect connection history, per-app domain/IP sheets, isolation, bypass and exclusion. Preserve the selected app ID and previous filter on return.
* Firewall → FirewallSettingsFragment. Universal rules → UniversalFirewallSettingsActivity. Match row versus switch actions for locked device, unused app, new app, unknown, UDP, metered, HTTP, lockdown and DNS bypass. Row taps that open the affected app list must not toggle policy.
* Universal IP/domain and app-wise IP/domain both open CustomRulesActivity on IP. Preserve the distinct APP_SPECIFIC_RULES + UID_EVERYBODY versus ALL_RULES + UID_EVERYBODY arguments in openCustomIpScreen and openAppWiseIpScreen. Switch IP/domain tabs. Inspect CustomIpFragment, CustomDomainFragment, RulesImportBottomSheet and RulesImportHelper. Simulate valid, duplicate, invalid, canceled and confirmed imports. Never alter another app’s policy when changing a scoped rule.

## 3. DNS

* DnsSettingsFragment → provider picker and type-specific fragments for DoH, DoT, DNSCrypt, ODoH, DNS proxy, Smart DNS and Rethink lists. Preserve selection, custom entries, validation, connected status, latency, record types, Split DNS and automation warnings. A saved change updates Home. Cancel leaves the selected ID intact.
* Trace handleProxyDnsUi and handlePreventDnsLeaksUi. App-backed DNS proxy disables the proxy DNS control. Leak prevention is disabled for an app-backed proxy unless proxy apps are excluded. Preserve the inverted display value for proxyDns.
* LocalBlocklistsBottomSheet, DnsBlocklistBottomSheet and RethinkBlocklistFragment → search, select, edit and apply lists. DNS logs → event detail → existing rule or list actions. Simulate download states without network requests. Keep a resolver error separate from intentional blocking.

## 4. VPN, WireGuard and proxies

* ProxySettingsActivity → WireGuard, SOCKS5, HTTP, Orbot or RPN. Keep multiple enabled proxies visible. Refresh uses fixture outcomes only. SOCKS5 and HTTP lists → CustomProxyEditorActivity and per-app assignment. OrbotBottomSheet handles simulated availability.
* WgMainActivity → add menu → file, QR or create. Open WgConfigEditorActivity, WgConfigDetailActivity and WgIncludeAppsActivity as applicable. Exercise simple/advanced modes, app assignments, relay, per-tunnel lockdown and reconnect states. Switching from active one-WG to general or active general to one-WG requires the disable dialog. Cancel preserves active configurations. Delete all requires confirmation. Do not collect real credentials.

## 5. Network and preferences

* TunnelSettingsActivity → all networks, LAN and carrier exclusions, proxy app exclusions, bypass, IP versions, default DNS, protocol translation, connectivity checks, metering and restore defaults. Retain dependent switches and separate Android lockdown from WireGuard lockdown. PingTestActivity and ConnectionCheckActivity must return local fixture results only.
* AntiCensorshipActivity → source-defined techniques and options. MiscSettingsActivity → logging, retention, appearance, notifications, activity summary, backup/restore, locale, biometrics, automation and diagnostic tools. Trace AutomationActivity for DNS automation. Preview permission, cancellation, failure and rollback. Debug-only options belong to debug. Do not invent paid or unavailable services.

## 6. Activity, RPN and other paths

* Stats → SummaryStatisticsFragment → SummaryStatsFilterBottomSheet and DetailedStatisticsActivity. Preserve period and selection. NetworkLogsActivity supports network, DNS, Rethink and WireGuard views where enabled. Follow ConnectionTrackerFragment, DnsLogFragment, RethinkLogFragment and WgNwStatsFragment. Use ConnTrackerBottomSheet and source-defined details, then return to the same filter and position. No extra graph or shortcut.
* RPN → channel-specific purchase or server selection → server settings, remote services, bypass apps, purchase history and recovery. Follow RethinkPlusManagePurchaseFragment, PurchaseConflictBottomSheet and RpnEntitlementRecoveryBottomSheet. Simulate valid, expired and missing entitlement. No actual checkout.
* WelcomeActivity and tour → first-run prompts. AboutFragment → information and existing links via local simulation. Include alert, app lock, support, restore, error and other reachable routes in the manifests. Cross-check the source index for remaining sheets and dialogs. Mark unavailable external behavior separately from a missing screen.
