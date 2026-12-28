# AI Studio Chat

## 2026-12-27 — v1.6 navigation checklist implementation

Completed the Implementer handoff from `CHECKLIST.md` (steps 1–4 of `Rethink_UI_v1.6_Navigation_Plan.md` plus review corrections F-1 through F-4), preserving the verified Step 0 shared sheet fixes, the v1.5 dashboard design, five root tabs, nine quick sheets and `1.5.0` version label.

### Summary of changes
- **Store & shell (`src/types.ts`, `src/store/useAppState.tsx`, `src/App.tsx`, `src/components/BottomNav.tsx`, `src/components/Controls.tsx`):** Added per-tab `tabStacks`, `visitedTabs`, stable route entry IDs, `dataEpoch`, `EntryIdContext`, `useDraftGuard`, `completeRpnActivation` (F-4) and `completeBackupRestore`. Hidden inactive entries with `className="hidden"` (not `inert`). Kept `<BottomNav>` persistent outside `<main>` (hidden only on `welcome`). Standardized 48×48 RTL-mirrored Back buttons on `AppTopBar` and child headers.
- **Full-page conversions (12 routes):** `firewallAssist`, `activityDetails`, `logInterval`, `connTracker`, `rulesImport`, `orbot`, `orbotIncludeApps`, `backupRestore`, `rpnServerSettings`, `rpnRecovery`, `rpnStats` (fixed `minutesAgo <= 1440` to match 24h labels) and `rpnSsids`.
- **Home, Apps, DNS, Proxy, Settings, Stats & RPN screens:** Added Pause banner on Home (countdown, Reopen, Resume); replaced `sr-only` Back controls with visible Back buttons; added F-1 rule import scope lock/duplicate/IPv4 validation; added F-2 stale `dataEpoch`/snapshot conflict dialogs on parked editors and staged sheets; added F-3 scoped interval log context and chips; converted `RpnManagePurchaseScreen`, `RpnConfigDetailScreen`, `ServerSelectionScreen`, `RethinkPlusScreen` and `PauseScreen` headers; staged `AutoExcludeCountriesSheet` with Cancel/Apply and stale check; removed dead sheet exports (`AppRuleSheet`, `DnsBlocklistSheet`, `PcapFilesSheet`, `ServerSettingsSheet`, `RpnRecoverySheet`, `PurchaseConflictSheet`).
- **Fixes during verification:** Guarded optional `state.secondsRemaining ?? 900` in `HomeScreen.tsx` and optional `existing.name ?? ''` in `ProxyScreens.tsx`.
- **Tests (`tests/fidelity.cjs`):** Updated assertions for converted full pages (`logInterval`, `firewallAssist`, `orbot`/`orbotIncludeApps` using `Apply`, `connTracker`, `rpnStats` showing `Last 24 hours`) and visible Back buttons.
- **Handoff (`CHECKLIST.md`):** Marked v1.6 navigation **Pending review** and assigned Reviewer (GPT-6) to verify the rebuilt standalone HTML.

### Verification
- `compile_applet` / `npm run build` (`tsc --noEmit && vite build && cp dist/index.html rethink-standalone.html`): **passed** (`dist/index.html` 1,338.29 kB | gzip: 390.45 kB).
- `lint_applet` (`tsc --noEmit`): **passed** (0 errors).
- `cmp dist/index.html rethink-standalone.html`: **byte-identical**.
- `git hash-object rethink-standalone.html`: `c734d1dea221f676c7a61facafbbc6214fe0ffd3`.
- `node --check tests/fidelity.cjs`: **passed**.
- **Limitation:** Playwright and Chromium are not installed in this environment, so `tests/fidelity.cjs` and live browser checks were **not** executed against the rebuilt standalone HTML. No screenshots were generated, and no GitHub sync was performed (handled by user).

## 2026-12-27 — Reviewer findings N-1 and N-2 fixes

Fixed both major findings from the Reviewer handoff on commit `3772e37` without changing the v1.6 scope or `1.5.0` version label:
- **N-1 (`src/store/useAppState.tsx` + 8 guarded editors):** Updated `registerDraftGuard` and `useDraftGuard` to accept an optional `onProceed` callback. `selectRootTab` now walks dirty guards from top to bottom without slicing or mutating `tabStacks[tab]` beforehand; Keep editing/dismissal leaves the full stack and focus intact, while explicit Discard/Apply completes the full return to the tab root. Updated `AutomationScreen`, `BlocklistsScreen` (including forwarding `onProceed` through `apply()` and stale-conflict **Apply to current**), `RulesImportScreen`, `CustomProxyEditorScreen`, `OrbotIncludeAppsScreen`, `WgEditorScreen`, `RpnSsidsScreen` and `RpnRecoveryScreen` (guarding `typeof onProceed === 'function'` and wrapping `onClick` handlers in `BlocklistsScreen` and `RpnSsidsScreen`).
- **N-2 (`src/screens/HomeOverlays.tsx`, `src/screens/ActivityDetails.tsx`, `src/components/Controls.tsx`):** Preserved `initialBlocked` as `decisionFilter` state in `LogIntervalScreen`, computed totals from the full window while filtering grouped apps/rows to the active decision, made the Allowed/Blocked summary boxes interactive toggle buttons (`aria-pressed`), and forwarded `filterDecision` into `networkLogs` alongside window and event context. Also forwarded `filterDecision` on `ActivityDetailsScreen` outer chart taps and added `aria-pressed={selected}` to `SegmentedChip`.
- **Tests (`tests/fidelity.cjs`):** Added targeted N-1 assertions (guarded-top `Automation` Keep editing + Discard reset to root, and `Blocklists` Continue + Apply reset to root) and N-2 assertions (seeding `dual.example` with both `allowed` and `blocked` events in the same 10-minute window and asserting `ActivityDetails → logInterval → networkLogs` preserves each decision filter).
- **Handoff (`CHECKLIST.md`):** Marked N-1 and N-2 **Pending review** and returned to Reviewer (GPT-6) for Chromium verification.

### Verification
- `lint_applet` (`tsc --noEmit`): **passed** (0 errors).
- `npm run build` (`tsc --noEmit && vite build && cp dist/index.html rethink-standalone.html`): **passed** (`dist/index.html` 1,339.44 kB | gzip: 390.80 kB).
- `cmp dist/index.html rethink-standalone.html`: **byte-identical**.
- `git hash-object rethink-standalone.html`: `b4159f94892c8c707bd565971287fff3f08c7010`.
- `node --check tests/fidelity.cjs`: **passed**.
- **Limitation:** Playwright and Chromium are not installed here, so `tests/fidelity.cjs` and runtime browser checks could not be executed. No current guarded editor pushes a child route directly in the UI, so the guarded-parent-with-child path is enforced in `selectRootTab`'s `runNext` loop and awaits Reviewer runtime verification. Changes remain local for user GitHub sync.

## 2026-12-27 — Reviewer finding N-3 test correction

Fixed N-3 in `tests/fidelity.cjs` without modifying app source or the `1.5.0` version label:
- Replaced the hard-coded `{x:313,y:86}` heatmap click in the N-2 regression block with a position calculated from the live SVG bounding box (`x: gridBox.width * (23.5 / 24)`, `y: gridBox.height * (5.5 / 6)`), targeting column 23, row 5 (interval 143, 0–10 minutes ago) to match `ActivityHeatmap`'s `getBoundingClientRect()` click math.
- Seeded `dual.example` with distinct IPs in the same 0–10 minute window (`203.0.113.51` allowed at 2m ago; `203.0.113.52` blocked at 3m ago) and asserted in `NetworkLogsScreen` that each drill-down renders the matching event's IP and excludes the opposite-decision IP (`count() === 0`), replacing the non-rendered `domain rule` check.
- Updated `CHECKLIST.md` to mark N-3 **Pending review** and returned to Reviewer (GPT-6) for Chromium verification.

### Verification
- `node --check tests/fidelity.cjs`: **passed**.
- `lint_applet` (`tsc --noEmit`): **passed** (0 errors).
- `cmp dist/index.html rethink-standalone.html`: **byte-identical** at blob `b4159f94892c8c707bd565971287fff3f08c7010` (app source unchanged).
- **Limitation:** Playwright and Chromium are not installed in this environment, so `tests/fidelity.cjs` could not be executed. Changes remain local for user GitHub sync.


## 2026-12-27 — Verification blockers V-1 and V-2 fixed (pending review)

Addressed V-1 and V-2 from GitHub Actions runs `52086161604` and `52086249348` without modifying app source or the `1.5.0` version label:
- **V-1 (clean-build reproducibility):** Identified that the AI Studio shell exports `NODE_ENV=development`, which caused bare `npm run build` to bundle development React (`1,339,438` bytes / `1,339.44 kB`, old blob `b4159f94892c8c707bd565971287fff3f08c7010`). Rebuilt with `env -u NODE_ENV npm run build`, producing a deterministic production bundle (`911,353` bytes / `911.35 kB`, gzip `312.38 kB`, new blob `438d140641c3a5b59c7da0fbeebbf2d7afffc82c`) matching `dist/index.html` and a separate clean production build byte-for-byte. Noted a residual ~32-byte gap vs GitHub Actions' `911.32 kB` because AI Studio lacks `package-lock.json` (`bun.lock` resolved `react@19.3.1`, `tailwindcss@4.3.5`, `vite@6.4.6`).
- **V-2 (hidden parked-view test selectors):** Added `activeView = () => p.locator('main > div:visible').last()` in `tests/fidelity.cjs` and scoped `rows`, `Allow (15 min)` (lines 178 and 472), input/placeholder/label locators, `button[aria-expanded]`, activity/stats selectors, RPN `Stats`, theme color evaluation, and N-2 opposite-IP exclusion checks to `activeView()` and visible elements only, so hidden retained tab/stack views (`className="hidden"`) cannot be matched.
- Updated `CHECKLIST.md` to mark V-1 and V-2 **Pending review** and returned handoff to **Reviewer (GPT-6)** for GitHub Actions rerun.

### Verification
- `lint_applet` (`tsc --noEmit`): **passed** (0 errors).
- `env -u NODE_ENV npm run build`: **passed** (`dist/index.html` `911.35 kB` | gzip: `312.38 kB`, `911,353` bytes).
- `cmp dist/index.html rethink-standalone.html`: **byte-identical** at blob `438d140641c3a5b59c7da0fbeebbf2d7afffc82c`.
- Repeat clean `env -u NODE_ENV npx vite build --outDir /tmp/prod-dist2`: **byte-identical** to `dist/index.html` (`911,353` bytes).
- `node --check tests/fidelity.cjs`: **passed**.
- **Limitation:** Playwright and Chromium are not installed in AI Studio, so `tests/fidelity.cjs` could not be executed locally. Also, `package-lock.json` is absent here (`bun.lock` only), so confirm exact byte parity with `npm ci && env -u NODE_ENV npm run build` in the synced repo if CI flags a ~32-byte lockfile delta. Changes remain local for user GitHub sync.


## 2026-12-27 — v1.6 follow-up checklist items A-1 through A-7 implemented (pending review)

Implemented A-1 through A-5, A-6 (optional divider token cleanup), and A-7 from `CHECKLIST.md`, keeping the five-tab design, offline simulation, and internal version `1.5.0`. P-1 remains pending a handset check.

### Summary of changes
- **A-1 (`src/components/iconData.ts`, `src/screens/RpnAndAboutScreens.tsx`, `src/screens/ProxyScreens.tsx`):** Added `ic_hop`, `ic_laptop`, and `ic_unknown_app` using the pinned Android vector paths from `reference/android/app/src/main/res/drawable/` (omitting the stray off-viewport `M20,4H44` subpath on `ic_unknown_app`). Replaced `ic_back` with `ic_arrow_back` on both nested RPN headers, `ic_apps` with `ic_app_info_accent` (Proxy Forwarder), and `ic_dns` with `dns_home_screen` (Rethink DNS endpoints). Icon audit reports `137` icons and `0` missing references.
- **A-2 (`src/screens/RpnAndAboutScreens.tsx`, `src/screens/DnsScreens.tsx`):** Pinned headers outside `.rethink-scroll` on nested `RpnDashboardScreen` (via `AppTopBar` when `!isRoot`; root RPN tab remains arrow-free), `RpnConfigDetailScreen` (compact pinned green flag `<header>`), and `DnsDetailScreen` (pinned `Global` `<header>`).
- **A-3 (`src/screens/ProxyScreens.tsx`):** Updated `WgMainScreen` `AppTopBar` `onBack` to dismiss `addMenuOpen` before popping the route, added `aria-expanded={addMenuOpen}` on the Add button, and replaced the hidden `[data-back-handler]` button with a visible `Close` button carrying `data-back-handler`.
- **A-4 (`src/types.ts`, `src/screens/StatsAndLogsScreens.tsx`):** Added `'all'` tab support to `NetworkLogsScreen` (displaying `All | Network | DNS` when opened with `tab: 'all'`, preserving `initialTab` when toggling Rethink/WireGuard chips off). Updated `DetailedStatsScreen` to drill domain (`host`) and IP (`ip`) rows into `networkLogs` with `tab: 'all'`, `filterDecision`, `minAgoEnd`, and `windowLabel`, rendered provider/country/blocklist rows as non-interactive rows where exact log scope isn't supported, matched all `SECTION_TITLES` keys, and added `flex-1` to the scroll container.
- **A-5 (`src/components/HomeCharts.tsx`, `src/screens/ActivityDetails.tsx`, `src/screens/ProxyScreens.tsx`):** Converted WireGuard profile rows to native `<button type="button">` elements. Made `ActivityHeatmap` keyboard focusable (`tabIndex={0}`, arrow/Home/End/Enter/Space, focus ring, `aria-live` readout) and `TrafficSplineChart` keyboard focusable (`role="slider"`, hourly tooltip readout, arrow/Home/End/Enter/Space, `Escape` closes tooltip without popping the screen). Added a visible, focusable `View allowed/blocked/traffic logs` button in `ActivityDetailsScreen` while preserving card taps and swipes.
- **A-6 (`src/screens/StatsAndLogsScreens.tsx`):** Replaced undefined `var(--text-tertiary)` on the Network Logs filter divider with `var(--border)` (`aria-hidden="true"`).
- **A-7 (`src/screens/RpnAndAboutScreens.tsx`, `src/screens/StatsAndLogsScreens.tsx`):** Aligned `RpnStatsScreen`, `SummaryStatsScreen`, and `DetailedStatsScreen` to exclusive upper bounds (`minutesAgo < maxMinutes`) matching `NetworkLogsScreen` and `HomeActivity`.
- **Tests (`tests/fidelity.cjs`):** Added regression assertions for A-1 through A-7 including fallback-circle checks, exact Back arrow SVG path checks, top/bottom pinned Back visibility & hit-test without auto-scroll, double-back dismissal for `Escape`/edge swipe/Back button, keyboard focus/activation on WireGuard rows, heatmap, chart drill-down & traffic tooltip, divider computed color, Stats scoped drill-downs (connection-only domain, DNS-only IP, mixed domain, opposite decision, out-of-window events, Back scroll restoration, non-interactive countries), and the 1/123/1,439/1,440 min RPN boundary check with non-RPN exclusion.
- **Handoff (`CHECKLIST.md`):** Marked A-1 through A-7 **Pending review** and handed off to **Reviewer (GPT-6)**.

### Verification
- `lint_applet` (`tsc --noEmit`): **passed** (0 errors).
- `env -u NODE_ENV npm run build`: **passed** (`dist/index.html` `917.21 kB` | gzip: `314.56 kB`, `917,214` bytes).
- `cmp dist/index.html rethink-standalone.html`: **byte-identical** (`STANDALONE_MATCH=true`).
- `git hash-object rethink-standalone.html`: `291b5c73e8001aea5a8c46cb661b339d0b33d622`.
- `node --check tests/fidelity.cjs`: **passed**.
- Icon audit & `--text-tertiary` check: `137` icons, `0` missing, `0` `--text-tertiary` references.
- **Limitation:** Playwright/Chromium is not installed in AI Studio, so `tests/fidelity.cjs` could not be executed here. P-1 requires a handset check. Changes remain local for user GitHub sync.

## 2026-12-27 — Add SSID bottom sheet update

Updated `RpnSsidsScreen` (`src/screens/RpnAndAboutScreens.tsx`) so adding a Wi-Fi identifier (SSID) opens a shared `BottomSheet` instead of displaying the form inline above the rule list, preserving the full-page rule list, confirmed deletion, draft guard, stale-conflict checks, and Save/Cancel actions:
- Added `addSheetOpen` state with `openAddSheet` / `closeAddSheet` helpers (resetting the uncommitted sheet input so dismissing the sheet leaves no phantom dirty draft).
- Moved the SSID text input, Action select, Match Type select, and Cancel / Add SSID submit actions inside `<BottomSheet title="Add SSID" onClose={closeAddSheet}>` using a `<form>` so Enter submits and duplicate/empty validation keeps the sheet open with a toast.
- Updated `reloadLatest` to close the sheet cleanly, and added `flex-1` to the scroll container.
- Updated `tests/fidelity.cjs` SSID editor flow to open the bottom sheet, verify `Escape` dismisses the sheet without leaving the page, submit new rules via the sheet, check duplicate rejection, and preserve Discard/Save/Delete assertions.
- Rebuilt production standalone with `env -u NODE_ENV npm run build`: `918,218` bytes (`918.22 kB` | gzip `314.76 kB`), `cmp` matched `dist/index.html`, blob `0d4e61615c5179040b5ca6c8a71d43defd6034d7`. `tsc --noEmit` and `node --check tests/fidelity.cjs` passed. Playwright/Chromium is not installed here, so runtime checks await CI / Reviewer verification after user GitHub sync.

## 2026-12-27 — Home compact dashboard refinement H-1 through H-6 implemented (pending review)

Implemented H-1 through H-6 from `CHECKLIST.md` while keeping the five-tab navigation, offline simulation, internal version `1.5.0`, and untouched `rethink-standalone.html` (`bf917921de1ab7d534e50bc5f573f88677c5e28a`, per `AGENTS.md` CI ownership rules).

### Summary of changes
- **`src/screens/HomeScreen.tsx` & `src/screens/home.css` (H-1, H-2, H-3, H-5):**
  - Compact single-line header at 390 dp with muted `RETHINK` (`22 sp` / `1.375rem`), primary protection status (`14 sp`), green `RPN` emphasis (`--accent-good`) only when RPN is active, and muted uptime (`12 sp`). Both interactive targets (`.home-status-btn` and `.home-uptime`) enforce `>= 48 × 48 dp` without overlap (deviation from ~32 dp height recorded in `CHECKLIST.md` for owner review).
  - Compact `56 dp` summary row (`118/248` proportional flex basis at 390 dp, 8 dp margins/gap): icon-free two-line DNS card (provider `16 sp`, status/latency `12 sp`, green when healthy connected) and 3-column Apps card (`allowed/total` fraction with `--accent` numerator and `--text-secondary` denominator over `Apps allowed`, plus `Blocked`/`Bypassed` and `Isolated`/`Excluded` columns). Uses `flex-wrap` and semantic muted colors instead of reduced opacity so long DNS names, 3-digit counts and large font scales remain readable without clipping or overlap.
  - Compact `68 dp` protection row: Rules card displays all three universal rule counts (`Firewall`, `IP`, `Domain`) simultaneously as distinct `>= 48 × 48 dp` links to `universalFirewall` and `customRules` (`ip`/`domain`), removing hidden rules paging; Proxy card retains the four-slot health presentation with colored bars/dots only when RPN is active and monochrome stepped bars/dots otherwise, keeping count text at opacity 1 with semantic tokens.
  - Standardized `22/16/14/12/11 sp` Roboto typography in `rem` units, `--surface-container` parity (dark `#17181b`), and `>= 48 dp` Pause/Stop-Start/Protection modes buttons with the mode chevron rotated upward (`rotate-180`).
- **`src/components/HomeActivity.tsx` & `src/screens/home.css` (H-4, H-6):**
  - Two `48 dp` control rows separated by 8 dp: Row 4 pairs `Allowed`/`Blocked` (with solid/dashed line legend swatches in Graph mode) and directly tappable `10m`/`1h`/`24h`/`1w` presets; Row 5 pairs `Apps`/`Domain`/`Network`/`DNS` (14 sp labels, 16 sp counts) with the joined `ic_view_list`/`ic_view_chart` List/Graph toggle (`48 × 48 dp` each).
  - Removed pager dots, separate `.activity-totals` row, and graph marker dots. Lifted `range` state so range and category are shared across List and Graph while retaining prior list decision on return. Graph renders solid allowed (`--accent`) and dashed blocked (`--accent-bad`, `strokeDasharray="6 4"`) lines with paired `allowed/blocked` counts in each category button.
  - Preserved exact `0 <= minutesAgo < range.minutes` bounds (forwarded to `networkLogs`), partial-history truthfulness note when fixture history is shorter than the selected range, latest-first scrollable list, source context, temporary actions/undo, optional swipe and arrow-key switching.
  - Added non-color selection cues (`1.5px` semantic inset ring, `font-weight: 600`, `2.5px` bottom bar), paired-count `aria-label`s, and `aria-live` status readout.
- **`tests/fidelity.cjs` (H-6):** Updated Proxy case-insensitive regexes, Activity category regex locator, Graph/List assertions and responsive width checks (`320–800 px`), and added H-1..H-6 checks covering header targets/RPN emphasis, icon-free DNS, simultaneous Rules routes, proxy color vs monochrome, shared range/decision retention, partial-history note, `1w ×` log scope chip, `#17181b` surface parity, `>= 48 dp` bottom actions, upward chevron, non-color cues, 3-digit counts/long DNS name and `fontScale=1.3` fit at `320/360/390 px`.
- **`CHECKLIST.md`:** Marked H-1 through H-6 **Pending review** and handed off to **Reviewer (GPT-6)**.

### Verification
- `lint_applet` (`tsc --noEmit`): **passed** (0 errors).
- `node --check tests/fidelity.cjs`: **passed** (`SYNTAX_OK`).
- `git hash-object rethink-standalone.html`: unchanged at `bf917921de1ab7d534e50bc5f573f88677c5e28a`.
- **Not run / limits:** Did **not** run `npm run build` / `compile_applet`, regenerate `rethink-standalone.html`, install Playwright/Chromium, or publish, per `AGENTS.md`. Runtime Chromium execution of `tests/fidelity.cjs`, screen-reader testing, and native handset checks await owner sync to GitHub and the GitHub Actions CI run.

## 2026-12-27 — Reconciled H-1..H-6 against approved renders and Visual Implementation Contract (pending review)

Compared the existing unsynced Home implementation against `reference/home-compact/list.png`, `reference/home-compact/graph.png`, and the updated Visual implementation contract in `CHECKLIST.md`, fixing every visual discrepancy without redesigning or removing functionality:

### Corrections applied
- **`src/screens/HomeScreen.tsx`:**
  - Centered status between `RETHINK` and uptime with bold green `RPN` (`fontWeight: 700`, `--accent-good`) when RPN is active.
  - Converted Apps summary into a baseline-aligned 3-column × 2-row grid (`allowed/total` above primary `Apps allowed`, pink `Blocked` count above primary `Bypassed`, primary `Isolated` above `Excluded`).
  - Updated headings to **`Universal rules`** and **`RPN · Proxies`** (when `state.rpnActive`, keeping existing non-RPN labels like `Travel`).
  - Removed extra `.home-proxy-dot` dots from Proxy health slots (4 dp rounded horizontal bars only, count then label).
- **`src/components/HomeActivity.tsx`:**
  - Removed extra solid/dashed line swatches inside Row 4 `Allowed`/`Blocked` buttons in Graph mode (keeping pure text tinted legend + descriptive `aria-label`s).
  - Flipped Row 5 category layout to **label (14 sp primary) above count line (16 sp)** with spaced inline `allowed / blocked` pair in Graph mode.
  - Replaced bar-chart icon with a crisp 26 dp line-chart SVG alongside `ic_view_list` (`26 dp`).
  - Updated Graph plot lines to edge-to-edge `2.5 px` (`x = i / (buckets - 1) * 100`) and List row app badges to `36 dp`.
- **`src/screens/home.css`:**
  - Matched contract geometry & radii (`14 dp` on rows 2–3, `12 dp` flush contiguous controls on rows 4–5 with **no borders, outlines, separators, or bottom bars**, `16 dp` on panel, `178/188`, `152/214`, `270/96`, and `56/246/56` bottom actions with `12 dp` top / `8 dp` bottom padding).
  - Used exact theme chip tokens (`--chip-bg-highlight`, `--chip-negative-bg`, `--chip-neutral-bg`) for active segments and action pills, with pink tint/all-pink counts in Blocked list, blue tint/all-blue counts in Allowed list, and amber tint in Graph mode.
  - Updated List rows to `16 sp` primary title, `14 dp` inset dividers, and `48 × 114 dp` pill action buttons; updated Graph axis labels to `12 sp`.
  - Used `em`-based flex-basis and `auto-fit` category tracks so large `fontScale` and 320 px widths wrap cleanly without clipping.
- **`tests/fidelity.cjs`:** Updated `RPN · Proxies` regex, added assertions for bold green `RPN`, `Universal rules`, dot-free proxy bars, label-above-count ordering, exact chip fill tokens, `48 px` rows 4 & 5, identical List/Graph panel bounds, spaced ` / ` separator, `56/246/56` bottom actions, font-weight selection cue, and stress tests (`fontScale=1.3`, 3-digit counts, long DNS name at `320/360/390 px`).
- **`CHECKLIST.md`:** Preserved the entire Visual implementation contract and both reference image links; marked H-1..H-6 **Pending review** and documented deviations (48 px header hit-target height, responsive wrapping under large fonts/320 px, and low tint-vs-base contrast caveat).

### Verification
- `lint_applet` (`tsc --noEmit`): **passed** (0 errors).
- `node --check tests/fidelity.cjs`: **passed** (`SYNTAX_OK`).
- `rethink-standalone.html`: untouched (`bf917921de1ab7d534e50bc5f573f88677c5e28a`).
- Reference images preserved: `reference/home-compact/list.png` (164,370 bytes) and `reference/home-compact/graph.png` (162,516 bytes).
- **Not run / limits:** Did **not** run `npm run build` / `compile_applet`, install Playwright/Chromium, or publish, per `AGENTS.md`. Side-by-side Chromium visual verification, screen-reader testing, and handset checks await owner sync and GitHub Actions CI.

## Turn 3 · Mobile phone screenshot reconciliation (`Screenshot_20261228_004848_Brave_fc2725e4.jpg`)

- **Diagnosed from screenshot:** At 340–360 dp phone widths (Android Brave preview), large `em` flex-basis values (`13.5em`, `10.25em`/`10.75em`, `9.25em`/`12.25em`, `15.5em`) plus `@media (max-width: 360px)` / `@media (max-width: 345px)` caused Rows 2–5 to wrap onto stacked lines, `.home-apps` to lose its 3-column × 2-row layout, `.activity-categories` to stack 2×2, `.activity-view-toggle` to stretch full-width on its own row, list subtitles to truncate timestamps (`Network · ...`), and `Configure` in `BottomNav` to truncate (`Configu...`).
- **Fixed in `src/screens/home.css`, `src/components/BottomNav.tsx`, and `tests/fidelity.cjs`:**
  - Switched Rows 2–5 to proportional `flex: <ratio> 1 0%` with tight `em`-based `min-width`s (`6.375em`/`13.25em`, `9em`/`9.875em`, `7.5em`/`12em`, `13.75em`/`96px`), adjusted `.home-proxy-grid` column floor to `2.25em` (`3px` gap), and tightened spacing below `375px` (`--edge: 6px; --gap: 6px;`) so 340–390 px phones stay on crisp single horizontal rows at normal scale while `320px` and `fontScale=1.3` still wrap without overflow.
  - Removed the `<= 360px` flex override on `.home-apps` and `<= 345px` 2×2/full-width overrides on Row 5 (replaced with a `< 336px` 2-col `.home-apps` fallback only for extreme narrow + scaled viewports); fixed `.home-status-btn` wrap conflict (`white-space: nowrap` removed).
  - Allowed `.activity-entry small` to wrap cleanly (`overflow-wrap: anywhere`) instead of truncating timestamps and tuned `.activity-row` `min-height: 70px`.
  - Adjusted `BottomNav` tab labels to `12sp` (`letterSpacing: 0.02em`, `px-0.5`) so `Configure` renders untruncated across mobile widths.
  - Added single-row geometry checks at `390px` and `360px` (`proxyBars`, `row2`–`row5`, `cats`) and `Configure` label non-truncation assertions to `tests/fidelity.cjs`.

## Turn 4 · Mobile screenshot polish (`Screenshot_20261228_005347_Brave_504e38e6.jpg`)

- **Fixed from follow-up screenshot:**
  - Switched `.home-apps` grid columns to `minmax(max-content, 82fr) minmax(max-content, 81fr) minmax(max-content, 69fr)` with `6px` `column-gap` so `Apps allowed` never collides with `1 Bypassed`.
  - Tuned `<= 375px` card share and spacing (`.home-dns` `flex: 124 1 0%`, `.home-rules` `168` / `.home-proxy` `198`, `4px` proxy grid gap, `.activity-row` `min-height: 64px`, `.activity-action` `min-width: 96px`) so `Example DNS` / `Connected · 29ms` stay on 2 lines, proxy slot labels stay separated, and list metadata keeps timestamps on 1 line.

## Turn 5 · Card 2 right-edge polish (`Screenshot_20261228_011126_Brave_7f84d919.jpg`)

- Verified Rows 1–5, proxy bar layout, activity list/toggle, and `BottomNav` labels all render cleanly in single horizontal rows on the 360 dp phone preview.
- Caught slight right-edge crowding on `Excluded` inside Card 2 (`.home-apps`): adjusted `<= 375px` `.home-dns` (`flex: 112 1 0%; padding: 6px 5px;`), `.home-apps` (`padding: 6px; column-gap: 4px;`), and `.home-apps-stat` (`gap: 3px;`) so `Example DNS` / `Connected · 29ms` stay 2 lines while `Excluded` keeps comfortable right padding inside the card.
