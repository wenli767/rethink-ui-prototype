# Rethink UI v1.6 navigation plan

[Audited v1.5 source](https://github.com/wenli767/rethink-ui-prototype/tree/86195c10e5c668256d5c016f0ca975cc408875b3) · [Current handoff](https://github.com/wenli767/rethink-ui-prototype/blob/main/CHECKLIST.md)

**Superseded navigation decision (2026-12-28):** The owner changed the tab contract after this plan: every bottom-tab tap now opens its root, including reselect; dirty child edits require confirmation, and Home filters remain available. Home graph and activity list now share a responsive viewport, with only list items scrolling in normal handset mode. Historical tab-resume instructions and test expectations below are retained as evidence, **not** instructions for current implementation. See [CHECKLIST.md](CHECKLIST.md) and [CHARTER.md](CHARTER.md).\n\n**Current-state note (2026-12-28):** This is a **historical implementation plan**. Statements below describing conversions as "planned" or "not implemented" refer to its original drafting stage, not necessarily to current `main`. For implemented web behavior and CI evidence, use [the current handoff](CHECKLIST.md) and [UX Design RFC](UI_UX_PROPOSAL.md), then verify the current source/tests; no native Android fixes are implied.

**Decision.** Keep Home, Stats, RPN, Configure and About visible on every ordinary page. Use a visible Back arrow whenever a page has a parent. Reserve bottom sheets for short choices and dialogs for decisions that require attention. Users can complete each task with on-screen controls alone.

**Delivery status.** The first change on main implements the shared dimmed background, close control, handle dismissal and layer isolation. The page conversions, tab histories and draft changes below are planned. The second technical review's F-1–F-4 are addressed in this plan but **not yet implemented or verified**. Keep the v1.5 tag fixed. Publish v1.6 only after the remaining work passes review.

## What the v1.5 audit found

Reviewed the five roots, 45 declared route variants, overlay dispatcher, local sheets and dialogs, navigation state and Back handlers. Ran the existing Chromium suite against the standalone HTML, blob `e149c38a600aa7b6e7a9f364607b7bc0853859fb`, with additional touch, keyboard and layout probes at 390 × 780. The inventory is source-based. Runtime checks sampled workflows and did not exercise every variant or a native Android build.

| Finding in v1.5 | Effect | v1.6 decision |
| --- | --- | --- |
| `src/App.tsx` shows the tab bar only when there is no current route. `src/store/useAppState.tsx` clears a single stack on tab selection. | Apps had zero visible navigation bars. Graph → Stats → Home reopened the blocked list. | Keep a stack per tab and retain each page's local view state. |
| Apps and Network Logs hide Back until keyboard focus. Blocklists creates a hidden handler only when dirty. The nested Rethink+ offer shares a root header. | The Apps Back button measured 1 × 1 CSS pixels before focus. Some pages require knowledge of system Back. | Put one visible arrow in the existing header of each child, including search, error and empty states. |
| The shared sheet already used a theme scrim. The handle was decorative. Two large sheets could occupy the whole viewport. | Dragging down 145 px left Mode open. Full-height sheets hid the outside dismissal target. | Give every sheet a reachable Close button, functional handle, clear backdrop and scrollable body. |
| The graph opened a second sheet for intervals. Orbot rendered a separate app picker outside the shared dismissal mechanism. | Two dialogs were present in each path. Escape closed both Orbot layers in one step. | Isolate the active layer now. Replace both chains with pages in the migration. |
| Apps and Stats stage filters. Record types and excluded countries write through immediately. | The same dismissal can abandon or retain changes. | One choice commits on selection. Multi-select commits only on Apply. |
| Pause and Resume replace navigation state. RPN Stats labels a 60-minute query as 24 hours. | Leaving Pause can hide its controls. A drill-down can misstate its time window. | Keep the timer independent of the page. Match the RPN query and labels when converting that page. |

Evidence is in [routing and layers](https://github.com/wenli767/rethink-ui-prototype/blob/v1.5/src/App.tsx), [history and Back](https://github.com/wenli767/rethink-ui-prototype/blob/v1.5/src/store/useAppState.tsx), [route definitions](https://github.com/wenli767/rethink-ui-prototype/blob/v1.5/src/types.ts), [shared controls](https://github.com/wenli767/rethink-ui-prototype/blob/v1.5/src/components/Controls.tsx) and [screen implementations](https://github.com/wenli767/rethink-ui-prototype/tree/v1.5/src/screens).

## Navigation controls

| Surface | Persistent tabs | Leading control | Other controls and exit |
| --- | --- | --- | --- |
| Root page | Yes, current tab highlighted | Title or existing brand | Keep local actions. Selecting another tab restores its last page. |
| Child page | Yes, originating tab highlighted | ← Back | Return one step to the actual caller. Keep task actions on the right. |
| Editor or selection page | Yes | ← Back | One Save, Apply or task-specific commit action. Cancel exits through the same draft guard. |
| Quick sheet | Behind the sheet, dimmed and inactive | Centered handle | Top-right × Close. Drag down, tap outside or use Back. Single selection closes. Multi-select uses Apply. |
| Decision dialog | Underlying screen dimmed and inactive | Decision title | Cancel and a named action such as Delete. Required decisions retain explicit safe exits. |
| First launch or simulated exit | No | No arrow | Get Started or Explore Home first. The simulated exit offers Reopen Rethink. |

Use the existing arrow icon and header style, with a 56 px minimum header and at least 48 × 48 CSS px per navigation target. Mirror the leading arrow in RTL. Keep the header visible while the body scrolls. Give icon buttons accessible names, preserve visible keyboard focus, and announce the current tab. Avoid duplicate headers and duplicate Save actions. Put tabs in the shell's layout flow, with room for safe areas. Remove compensating bottom padding where it creates empty space. Keep the last row, floating buttons and editor actions reachable with a keyboard open.

### How returning works

1. A tab switch parks the current stack, including search, scroll, selected item, category, time window, graph/list mode, expanded rows and unsaved edits. Restore a tab's last entry when selected. Never push a tab onto another tab's history.
2. Tapping the active tab on a child returns to that tab's root after checking any drafts that would be removed. Tapping the active root leaves its filters and scroll unchanged. A blocked RPN tab leaves the current stack untouched.
3. A child belongs to its caller. Home → DNS → Blocklists and Configure → DNS → Blocklists return to different callers. An explicit jump to another tab uses tab selection. A card that opens a child keeps the caller selected.
4. Back handles the top decision or sheet first, then the active page's draft guard, then one page. On another tab's root it selects Home and restores Home's saved position. At the Home root it simulates exit. Reopen preserves the session. Never walk a loop of previous tabs.
5. In the HTML, route Escape, Alt+Left and the existing left-edge gesture through the same decision as the visible control. Let a focused input or open picker consume its own dismissal first. Ignore horizontal graph gestures outside the edge zone. On Android, test system Back and the keyboard separately during the port.
6. A dirty page offers Keep editing, Discard and a valid Save or Apply where supported. Canceling the prompt keeps input and focus. Only continue a requested pop or reset after resolving affected drafts. Ordinary tab switches preserve drafts without prompting. **Before committing a retained draft, revalidate its target and base state against current committed data.** If another edit, deletion or restore changed it, offer a clear resolution; never silently overwrite newer state or recreate a deleted target. After a destructive restore or demo reset, clear stale entries across all tabs. Never persist sample recovery codes in history.

## Page inventory

### Five roots

All five are full pages with tabs and **no Back arrow**. Their on-screen escape is another tab. A root's toolbar actions stay separate from navigation.

| Tab | Keep visible or immediately available |
| --- | --- |
| Home | Protection controls, mode picker, Pause or Resume, activity category, time and list/graph controls |
| Stats | Period, filter sections, individual reports and the existing connection action |
| RPN | Offer for inactive subscriptions or server dashboard for valid/expired plans. Preserve the alpha restriction and the startup fallback. |
| Configure | Existing feature rows and status summaries. Restore the originating row on return. |
| About | Manage RPN, support and existing simulated links |

### Existing routes

Every row below is a full page. **Tabs + ←** means the five tabs and one visible leading Back arrow. All page actions are additional to that arrow. Preserve existing immediate toggles unless a row specifies a draft. Reuse the same layout when a scoped list is empty or an item has disappeared.

| Screen and route | Navigation | Task controls and return contract |
| --- | --- | --- |
| Apps · `apps` | Tabs + ← | Back beside search. Filter & Sort opens a sheet. Restore query, chips, order and row. |
| App details · `appInfo` | Tabs + ← | Keep policies, rules and logs for this app. Return to its caller, including Stats. |
| Firewall · `firewall` | Tabs + ← | Keep quick settings and links to universal and custom rules. |
| Universal firewall · `universalFirewall` | Tabs + ← | Keep switches and rule-specific log links. |
| Domain and IP rules · `customRules` | Tabs + ← | Keep scope, app ID and selected tab. Add and Import remain distinct. |
| DNS · `dnsDetail` | Tabs + ← | Keep resolver, section and settings. Put Back beside the existing header controls. |
| Other DNS · `dnsProtocolGrid` | Tabs + ← | Choose a protocol to open its providers. |
| Providers · `dnsProviderList` | Tabs + ← | Retain protocol and existing provider actions. Return to the same list after editing. |
| Blocklists · `blocklists` | Tabs + ← | Back beside Simple / Advanced. Keep Discard and Apply above tabs. Preserve separate on-device and remote drafts. |
| Rethink DNS endpoints · `rethinkBasicConfig` | Tabs + ← | Keep endpoint controls and source-specific blocklist entry. |
| Proxy · `proxySettings` | Tabs + ← | Keep service status and existing provider choices. Preserve Home's conditional destination. |
| WireGuard · `wireguard` | Tabs + ← | Add, mode and profile list. Dismiss any open Add menu first. |
| Profile · `wgDetail` | Tabs + ← | Edit, included apps, enable and confirmed Delete. Return to the list after deletion. |
| WireGuard editor · `wgEditor` | Tabs + ← | Create, edit, file and QR previews share Save and Cancel with validation. |
| Included apps · `wgIncludeApps` | Tabs + ← | Keep current assignment behavior and profile identity, including RPN-backed assignments. |
| HTTP / SOCKS5 list · `customProxyList` | Tabs + ← | Add, edit and confirmed Delete. Retain proxy type. |
| Proxy editor · `customProxyEditor` | Tabs + ← | One Save plus Cancel. Forwarder selection changes only the editor draft. |
| Anti-censorship · `antiCensorship` | Tabs + ← | Retain switches, explanations and existing dependencies. |
| Network · `tunnelSettings` | Tabs + ← | Keep grouped settings and confirm reset. |
| Settings · `miscSettings` | Tabs + ← | Keep logging, language, backup and advanced entry points. |
| Advanced · `advancedSettings` | Tabs + ← | Retain build restrictions and an exit when unavailable. |
| Automation · `automation` | Tabs + ← | Save package input explicitly. Preserve immediate switches and warnings. |
| Ping test · `pingTest` | Tabs + ← | Keep simulated test actions and results. |
| Connection check · `connectionCheck` | Tabs + ← | Keep diagnostic results and their simulated status. |
| Logs · `networkLogs` | Tabs + ← | Visible Back before search or above the tab strip. Restore log type, search, decision, app, rule, server and position. |
| Detailed Stats · `detailedStats` | Tabs + ← | Keep metric, period and scroll through app and log drill-downs. |
| Console · `consoleLogs` | Tabs + ← | Retain the console actions and position. |
| Events · `events` | Tabs + ← | Keep the event list and reading position. |
| Pause · `pause` | Tabs + ← | Keep ±1 minute and Resume. Back leaves protection paused. Show countdown, reopen and Resume on Home. Expiry removes only Pause and leaves other tabs alone. |
| Welcome · `welcome` | No tabs or arrow | Pre-entry exception. Get Started opens the simulated permission flow. Explore Home first enters the shell. Back follows the explore path. |
| App Lock · `appLock` | Tabs + ← | This is a preference page. Retain the simulated biometric prompt. |
| Alerts · `alerts` | Tabs + ← | Return to the originating status screen. |
| Support · `support` | Tabs + ← | Keep simulated help and report actions. |
| Server list · `rpnServerSelection` | Tabs + ← when pushed | As the RPN root omit ←. Keep location search, settings and account actions. |
| Rethink+ offer · `rpnOffer` | Tabs + ← when pushed | As the RPN root omit ←. Choose a plan or Restore. Proxy → offer returns to Proxy. |
| Plans · `rpnPurchase` | Tabs + ← | Keep plan choices, recovery and conflict handling. |
| Server details · `rpnConfigDetail` | Tabs + ← | Preserve server ID, assignment, relay, SSIDs and log scope. |
| Bypass apps · `rpnBypassApps` | Tabs + ← | Retain assignment switches and count. |
| Remote service · `rpnRemoteService` | Tabs + ← if used | Defined and rendered. No push found in the audit. Keep conditional until reachability is resolved. |
| Manage plan · `rpnManagePurchase` | Tabs + ← | Keep purchase, recovery, history and cancellation actions. |
| Purchase history · `purchaseHistory` | Tabs + ← | Restore the account context. |
| Server orders · `serverOrderHistory` | Tabs + ← | Return to the caller, including server settings. |
| Checkout · `checkout` | Tabs + ← | Cancel or Activate simulated plan. Replace the completed step so Back cannot repeat activation. |
| TCP proxy · `tcpProxy` | Tabs + ← | Preserve experimental controls and gating. |
| Firewall Bubble · `bubble` | Tabs + ← | This is the settings preview for a simulated floating control. |

### Decisions for current overlays

The v1.5 overlay union has 19 specialized entries plus the generic dialog. Two specialized entries lack an opening call. The remaining 17 plus six locally rendered surfaces give **23 tasks**. Of those, move 13 to pages, keep eight sheets, move one switch inline and use one warning dialog. Converting the separate DNS for bypass dialog brings the final sheet list to **nine**. These are task counts. Reusing a route avoids creating a duplicate page.

#### Thirteen tasks to move to full pages

All get **tabs + ←**, with no handle or ×. Preserve their caller as a stack entry. Pass stable identifiers and derive current data from the store.

| v1.5 surface | Page controls and reason |
| --- | --- |
| Recently Blocked · `firewallAssistSheet` | Apps / Domains, search, refresh, Allow 15 min, Revoke, Trust and Undo. Keep the 15-minute window distinct from Home's hour and preserve logging-off and stopped states. |
| Last 24 hours · `activityDetails` | Keep charts, paging and logs. Back restores Home's graph, series, category and range. |
| Interval · `logIntervalSheet` | Keep 10 min / 1 hr / 24 hr, expanded app and scoped logs. Back returns to the chart. |
| Event details · `connTrackerSheet` | Show the decision, reason, applicable rule actions and app link. Preserve the event ID and originating list or graph. Handle an expired event. |
| App rules · `appRuleSheet` | Reuse scoped `customRules` after verifying per-app actions. Preserve app and Domain / IP context. |
| Import rules · `rulesImportSheet` | Validate, show duplicates and errors, Confirm Import or Cancel. Editing invalidates the previous preview. |
| Orbot · `orbotSheet` | Keep modes, status, information and assignment entry. Preserve unavailable, installation and lockdown states. |
| Orbot included apps · local picker | Long app list. Stage changes, Apply or Cancel. Return to Orbot and validate assignments before enabling. |
| Backup & restore · `backupRestoreSheet` | Keep Include logs, Backup and Restore. Confirm the exact operation. Only successful restore resets stacks. |
| RPN server settings · `serverSettingsSheet` | Navigation hub for country exclusions, order history and purchase recovery. Each returns here. |
| Purchase recovery · `rpnRecoverySheet` | Sample token field, Restore and Cancel. Validate before committing. Keep all purchase flows simulated. |
| RPN Stats · local `RpnStats` | Show traffic, apps and View connection logs. Use the same 24-hour window for totals and labels. Keep RPN scope and return to the report. |
| Wi-Fi identifiers · local `SsidEditor` | Add, exact/partial match, duplicate checks, confirmed deletion, Save and Cancel. Keep the selected location. |

#### Nine bottom sheets

Use the same dimmed background, handle, × and dismissal paths on every row. Leave tabs inaccessible until the sheet closes. All dismissals without Apply roll back staged selections. Keep a single modal open. Close it before following a link to a page.

| Sheet | Commit behavior |
| --- | --- |
| Protection mode · `homeModeSheet` | Select an enabled mode and close. Refresh stays open. Lockdown and proxy explanations retain their appropriate exits. |
| Apps Filter & Sort · local picker | Stage scope, policy and order. Apply together. |
| Stats sections · `statsFilterSheet` | Select all changes the draft. Apply commits. |
| Allowed DNS record types · `dnsRecordTypesSheet` | Stage the bounded list and Apply. Preserve existing validity rules. |
| DNS for bypass · local dialog in v1.5 | Choose System DNS, Rethink DNS or None, then close. |
| Proxy forwarder · local picker | Choose a forwarder or None, update the calling draft and close. |
| Auto-exclude countries · `autoExcludeCountriesSheet` | Stage the current short list and Apply. Promote to a searchable page if a full country catalog is introduced. |
| Language · local picker | Select and close. Preserve the current preview's localization limits. |
| Bug report files · `bugReportFilesSheet` | Export one sample, close and report simulated success. No external sharing. |

#### Other surfaces

- Put the single simulated PCAP switch from `pcapFilesSheet` inline with its explanation. There is no file browser in this version.
- Convert `purchaseConflictSheet` to a warning with Keep current plan. Use the generic `dialog` for permission and always-on prompts, conflicts, destructive actions and unsaved changes. Keep the local Restore defaults and Close Connections confirmations. Preserve System DNS information and Copy. Never let a backdrop activate a primary action.
- `appFilterSheet` and `dnsBlocklistSheet` are registered without an observed opener. The working Apps filter is local. Trace dynamic entry points before deleting either definition. If blocklist details become reachable, use a child page for inspection and editing.
- Keep menus anchored, toasts nonblocking and the demo drawer outside production navigation. The dormant tour gets no new entry point. Simulated exit is outside the shell.

## Second technical review · scope-preserving corrections

The second review retained the five roots, route classifications, nine quick sheets and navigation decisions. **F-1** (rule-scope imports), **F-2** (stale parked drafts), **F-3** (loss of scoped log context) and **F-4** (post-activation RPN history) remain open **implementation findings**, with requirements and tests integrated below. **F-5** (sheet scrim, dismissal and focus) and **F-6** (Orbot double-dismiss) are resolved by the existing step 0 change; do not reopen them without new evidence. These are corrections to planned behavior, not new screens or features.

## Implementation sequence

### 0 · Shared sheet behavior delivered with this plan

In `src/components/Controls.tsx` and `src/index.css`, cover the entire viewport with one black scrim. Use the existing theme opacity of 38% in light, 62% in dark and 72% in black. Dim the page and tab bar together. Keep the panel opaque. Inactive layers contribute no additional tint. During migration, preserve a covered parent's state so a single Back returns to it.

Keep at least 48 CSS px of outside space above the panel and cap its height at 94% of the dynamic viewport. Keep the handle and Close visible while the contents scroll. A predominantly downward drag of at least 64 CSS px starting on the handle dismisses. Scrolling the content, tapping inside, and short or canceled gestures leave the sheet open. Respect reduced motion. Move focus inside, disable underlying controls, and restore the opener when it still exists. Use the same layer for Orbot's included apps.

**Technical review and fixes.** The first pass still allowed full-height sheets to obscure the outside area. The revised shared panel reserves the gap on every sheet and scrolls long titles with the body. Removing the independent Orbot wrapper fixes the double dismissal. Each sheet now requires a title or accessible label. Existing immediate-write settings retain their v1.5 behavior until step 3.

### 1 · Shell and history

- Define page metadata and stable entry IDs in `src/types.ts`. In `src/store/useAppState.tsx`, replace the single stack with per-tab entries and one guarded Back operation. Keep the global protection and timer state independent. Reconcile invalid IDs, expired service states and restored data before rendering a saved destination. Track enough of each editor's original target/base state to detect stale drafts after a tab switch.
- In `src/App.tsx`, mount one tab bar outside the scrolling page. Keep visited roots and callers stable. Hide inactive entries from focus and accessibility, pause their listeners and avoid duplicating timers. Store transient view state by entry ID if unmounting expensive content.
- Update `src/components/BottomNav.tsx` and `AppTopBar` in `Controls.tsx`. Convert Apps, Logs and Blocklists first. Replace hidden button clicks with explicit handlers. Apply the same rule to shared root/child components and test the nested RPN offer.

### 2 · Convert complete journeys

1. Home and Stats → reports → interval → scoped logs → event → app. Carry the selected time window, decision, event ID and app/domain/server filters into each drill-down; never widen a selected interval to unrelated app-wide logs. Preserve the original chart selection, filters and scroll on Back. Migrate Recently Blocked alongside these. Verify both direct and deep returns before deleting old overlay dispatch branches.
2. Apps → per-app rules → import, then Proxy → Orbot → included apps. Carry explicit rule scope and valid target through Add, Import, preview and commit: universal, all-apps and per-app must remain distinct. Importing from an app's IP rules must not create a universal rule or change another app's rules. Preserve validation, disabled states and app IDs.
3. Settings → backup and restore, then RPN → settings, recovery, stats and SSIDs. Preserve the selected location. After successful activation, renewal or recovery, remove obsolete checkout/purchase entries and duplicate dashboard destinations from the affected history, while retaining the true caller (including Proxy). Back must not reopen a completed purchase. Test restore, checkout completion, cancellation and timer expiry while another tab is active.

For each conversion update every trigger, the typed route, its renderer and tests in the same change. Remove obsolete overlay variants only after checking all call sites. Use the current Rethink surfaces, icons, type and status colors. Keep the v1.5 dashboard layout.

### 3 · Finish sheets and dialogs

Unify the nine choices above with one modal owner and a common dismissal callback. Split multi-select drafts from committed state; before Apply, reject or explicitly resolve edits to a changed, deleted or restored target. Keep Apply reachable above the safe area. Close before routing. Move the PCAP switch inline and keep confirmation actions explicit. Replace temporary two-layer regression checks with page-return assertions as those workflows migrate.

### 4 · Acceptance and release

| Exercise | Required result |
| --- | --- |
| Visit all five roots, then each reachable child at 320, 390 and 800 CSS px | One tab bar, one highlighted destination and exactly one visible Back on a child. No clipped controls or content under tabs. Welcome and simulated exit are the documented exceptions. |
| Home → graph → interval → logs → event → app, then return | One step per Back. Scoped logs match the selected time window, decision, event ID and applicable app/domain/server filters rather than showing all app activity. Original event, scroll, expanded app, chart window and Home category return. No sheet under a page. |
| Configure → Apps → search → app → Stats → Configure | Same app restored. Back restores search and list position. Re-selecting Configure at depth returns to its root. |
| Edit blocklists, a proxy, an SSID or an import, then switch tabs, cancel and retry | Switching preserves the draft. Back, Cancel and tab reset guard discarded work. Apply writes once in the correct scope; concurrent changes, target deletion and restore cannot be silently overwritten by a parked draft. |
| Open each sheet in all themes with touch and keyboard | One scrim, legible panel, inert background, no click-through, focus restored, and equivalent ×, outside, drag and Back behavior. A multi-select dismissal writes nothing. |
| Compare RPN root with Proxy → RPN and About → Manage RPN | Correct tab, header, plan state, alpha restriction and return path. Check valid, expired and inactive plans. On successful activation/renewal/recovery, Back returns to the true caller without obsolete purchase screens or duplicate RPN dashboards. |
| Pause, leave, resume or let it expire while inspecting a different tab | One timer, no interruption, accurate Home controls and no stale Pause entry. |
| Add and import IP/domain rules from global, all-apps and a particular app | The preview and final rules retain exact scope and valid target. A per-app import does not modify universal or other-app rules; canceled and invalid imports write nothing. |
| Try stopped, offline, logging off, empty history, missing item, restricted permission and canceled restore | A clear status and a safe on-screen way out. No real network, file access, billing or permission requests. |

For delivery, sync source, tests and the updated handoff to `main`. The [GitHub Actions workflow](.github/workflows/ui-fidelity.yml) runs `npm ci`, `npm run lint`, `npm run build` and `node tests/fidelity.cjs` against the **freshly generated standalone candidate**. Only if every check passes does it ensure main contains that exact tested HTML, creating a separate bot commit only if the file differs, then publish the same artifact to Pages. Do not manually rebuild or commit the generated standalone. Record the source revision, successful Actions run, generated-file commit and remaining gaps in the handoff. The reviewer verifies the deployed artifact against the tested candidate. Optional local diagnostics may run the same commands, but do not replace CI acceptance. Keep screenshot workflows retired.

Compare completion, tap counts, wrong turns and lost state against matched v1.5 scenarios. Retain v0.1.0 as the original comparison point. After owner review, version the approved build and prepare a short upstream walkthrough. Keep the Android fork independent. Native changes, public deployment and upstream contact are separate decisions.
