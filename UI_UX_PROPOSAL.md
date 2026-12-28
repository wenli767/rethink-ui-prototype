# Rethink for Android — UI/UX proposal

**Status:** Interactive design proposal for maintainer feedback; not an Android implementation or approved upstream roadmap.  
**Prototype:** [Live interactive preview](https://wenli767.github.io/rethink-ui-prototype/) · [Single-file HTML](rethink-standalone.html)  
**Source:** [Prototype repository](https://github.com/wenli767/rethink-ui-prototype) · [Original Rethink Android repository](https://github.com/celzero/rethink-app)  
**Prepared:** 2026-12-28. **Comparison:** the archived, faithful V9/v0.1.0 web recreation (before) versus screenshots of the current tested standalone redesign (after). Both sides depict our prototype, **not** original Android screenshots. The newest interactive state remains the [live preview](https://wenli767.github.io/rethink-ui-prototype/).

## Why propose this

Rethink has sophisticated DNS, firewall, app and routing controls. The design hypothesis is that users should be able to answer four frequent questions on Home without navigating unrelated settings:

1. Am I protected, and which DNS/proxy paths are active?
2. What was allowed or blocked recently?
3. Why did a specific app, domain or connection get that decision?
4. Can I inspect or temporarily change the appropriate rule without losing my place?

This is a usability proposal, **not a claim of objectively improved performance or task times**. A browser simulation cannot validate VPN/firewall behavior, Android lifecycle, purchases, permissions or production accessibility.

## Before-and-after: faithful recreation versus redesigned proposal

The **before** images come from the [V9 preserved screenshot archive](https://github.com/wenli767/rethink-ui-prototype/tree/screenshots-v9/verification/captures), which documented the faithful reproduction of the original Android interface before redesign. The **after** images are fresh 390 × 780 Chromium screenshots of [the current tested standalone HTML](rethink-standalone.html), saved at [proposal/captures/](proposal/captures/). The images depict the *web prototype at two stages*; neither column is an Android screenshot.

The first Home comparison uses the proposal's **capturedHome** scenario (RPN active) to match the V9 recreation's protection mode and basic app state. The graph comparison uses the separate **running** simulated activity scenario; counts and event fixtures differ, so compare **information architecture, visual hierarchy and actions**, not numerical totals. RPN and Configure images show retained features and the root destinations; screenshots alone do not prove native bug fixes.

### A. Home: from overview/dot grid to actionable activity list

| Faithful recreation — before (V9) | Redesigned proposal — after (current) |
| --- | --- |
| ![V9 faithful recreation, Home showing Blocked activity and dot grid](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/screenshots-v9/verification/captures/home-blocked.png) | ![Proposed Home, matched capturedHome scenario with active RPN and blocked-app activity list](proposal/captures/proposed-home-matched-recreation.png) |

The [alternative populated running-state Home screenshot](proposal/captures/proposed-home-activity-list.png) illustrates the redesigned list with a different fictional traffic set.

**Changed:** The original-style Home emphasizes status cards and compact activity indicators. The proposal reorganizes those same core status functions into a more compact hierarchy and gives a first-class list of recent blocked events, with joined category and decision filters. The density, icon alignment, more restrained padding and consistent type roles are intentional.

**Why:** A user checking "what just got blocked?" should be able to identify the entry and open its context without first searching another destination. **Cost / risk:** More content on Home may cause information overload and reduce whitespace; the full logs, Stats and configuration remain available. Measure time and taps to identify a blocked app, correct comprehension of counts, and large-font readability.

### B. Home: from dot-grid trend to explicit time-series graph

| Faithful recreation — before (V9) | Redesigned proposal — after (current) |
| --- | --- |
| ![V9 faithful recreation, original-style Home Blocked dot graph](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/screenshots-v9/verification/captures/home-blocked.png) | ![Proposed Home activity line graph with decisions, categories and time selection](proposal/captures/proposed-home-activity-graph.png) |

**Changed:** A switchable graph presents temporal patterns, Allowed and Blocked totals and explicit 10-minute/1-hour/1-day/1-week ranges. The list and graph remain two views of the activity panel, not separate root destinations. Counts for Apps/Domain reflect distinct entities; Network/DNS count events, so category totals can overlap.

**Why:** A line graph makes changes over time easier to compare than a small unlabeled density grid while keeping event details one switch away. **Cost / risk:** Time buckets, partial history, aggregation rules and the relationship between totals and plotted samples must be explained; do not equate different count types. Evaluate interpretation accuracy and whether users actually prefer the graph to the compact original.

### C. RPN tab: retain the familiar dashboard, correct destination semantics

| Faithful recreation — before (V9) | Redesigned proposal — after (current) |
| --- | --- |
| ![V9 faithful reproduction of the RPN tab](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/screenshots-v9/verification/captures/rpn-tab.png) | ![Current prototype RPN root destination reached from primary navigation](proposal/captures/proposed-rpn-root.png) |

**Changed:** The design keeps the existing RPN service/location controls but treats the primary tab as a stable **RPN landing destination**, with deeper location settings presented as child pages that have a visible return path. Retaining recognizable content is a feature, not an absence of work.

**Why:** Users should be able to move between primary tasks without landing unexpectedly in a settings subpage. **Cost / risk:** Subscription, eligibility and platform-specific RPN flows must still route correctly; screenshots alone do not validate destination behavior. See the [reported original Android RPN-tab problem](#bug-b--rpn-bottom-navigation-destination-opens-settings-instead-of-rpn-home).

### D. Configure: preserve familiar destinations while standardizing navigation

| Faithful recreation — before (V9) | Redesigned proposal — after (current) |
| --- | --- |
| ![V9 faithful reproduction of Configure](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/screenshots-v9/verification/captures/configure.png) | ![Current prototype Configure root](proposal/captures/proposed-configure-root.png) |

**Changed:** Configuration categories remain available and recognizable; the larger redesign is how child pages, Back controls, persistent tabs and short bottom sheets behave. We intentionally did **not** replace every settings hierarchy or move advanced controls into Home.

**Why:** Preserve the learning investment of experienced Rethink users while making normal return paths predictable. **Cost / risk:** Persistent navigation should have explicit exceptions for onboarding, warnings and other blocking flows; validate every drill-down and Android Back.

### Change-by-change rationale and validation

| UX decision | Before: faithful recreation | Proposed behavior | Justification | What to verify |
| --- | --- | --- | --- | --- |
| Home information hierarchy | Original-style status cards and compact activity indicators | Protected/paused status, DNS, apps, rules and active proxy status with unified spacing | Make operating state scannable | Protection accuracy, narrow-screen reflow, failure states |
| Recent traffic | Activity and log journeys require extra context switching | Recent decision list on Home with event/drill-down | Connect a block to the app/request and rule faster | Correct reason, safe return path and no accidental global changes |
| Activity exploration | Dot grid plus separate drill-downs | Joined list/graph, decision, category and range controls | Reduce scattered navigation; enable time comparisons | Window coverage, category overlap, no misleading totals |
| Temporary actions | Action paths scattered across detailed views | Limited-duration Allow/Block on app rows, with expiry and undo | Make reversal clearer while narrowing the action's scope | Undo, persistence, authorization and real native rule scope |
| Navigation | Historical native-style mixture of tabs and detail destinations | Five roots; Back on child pages; dismissible dimmed sheets for short choices | Give each destination a predictable way home | Child return paths, gesture/OS Back, subscription gates |
| Typography and color | Android-inspired styles with variable density | Shared Roboto roles, neutral-first selection, semantic blue/pink and RPN health accents | Improve grouping and consistency without rebranding | Contrast, TalkBack, text scaling, light/dark/black themes |
| Feature breadth | Existing advanced controls present | Keep advanced configuration, Stats, RPN and full logs | Avoid removing power-user workflows | Feature parity and original behavior |

**Evidence boundaries:** This is a qualitative **design comparison**, not an A/B usability study. The proposed screenshots come from a deterministic offline HTML simulation with fictional data. Web Chromium interaction checks pass, but Android behavior, accessibility, licensing/channel differences, performance and task completion improvements need independent native verification. For Android provenance see the [reference screenshot guide](reference/captures/README.md); those *original Android* images are **not** the before column of this redesign comparison.

## Proposed improvements

### 1. Protection and service summary on Home

- Keep a compact, single-line protection header with the RETHINK wordmark, clear protected/stopped status and uptime.
- Present DNS provider and connection state as two-tier information, with muted secondary details.
- Separate universal firewall/rule counts from proxy health rather than giving all metrics equal emphasis.
- Show only **active proxy types** in the Home summary (for example RPN and WireGuard when both are running); retain deeper settings for inactive services.
- Use semantic accent colors for active, idle, failing and stopped proxy indicators, and pair colors with readable labels.

**Why:** Reduce scanning across settings for the current operating state. **Tradeoff:** The compact summary cannot replace full configuration and diagnostics.

### 2. Activity that connects a decision to its source

- Put recent activity on Home, in a unified panel with **Allowed / Blocked**, **Apps / Domain / Network / DNS**, **list / graph** and **10m / 1h / 1d / 1w** choices.
- Use joined controls and consistent state styling instead of disjointed button groups. Use blue and pink selection accents without depending on color alone.
- Align totals beneath the Allowed and Blocked labels in graph mode. Keep chart selection and category/time choice legible at compact widths.
- Distinguish **distinct app/domain counts** from **network connection/DNS query counts** and disclose that categories can overlap.
- Make events open the relevant reason/detail screen. Keep a temporary Allow/Block action on **app rows only**, with visible duration, expiration and undo. Do not silently change a global app rule from a single DNS/network event.

**Why:** Preserve investigative context from aggregate signal to decision to rule. **Tradeoff:** More information on Home increases density; retain full Stats/log screens and simpler states.

### 3. Predictable navigation and overlays

- Retain the five primary destinations (**Home, Stats, RPN, Configure, About**) on ordinary pages.
- Give child pages a visible Back arrow and preserve each tab's history/selection where appropriate.
- Use dimmed bottom sheets for short, reversible choices, with a visible Close control and optional swipe dismissal.
- Use full pages for multi-step configuration, long lists, searches and tasks requiring persistent navigation.
- Reserve dialogs for consequential decisions, warnings and confirmations. Respect Android Back and dismiss layers before leaving the underlying screen.

**Why:** Avoid forcing users to use a tab to recover from an unexpected page. **Tradeoff:** Persistent navigation may need exceptions for sensitive dialogs or onboarding; retain native Android conventions.

### 4. Typography, visual hierarchy and accessibility

- Reuse the Roboto family, original icon language, Rethink status colors and five original navigation glyphs.
- Apply consistent roles across the app: page titles **18/26 Medium**, section headings **14/20 Medium**, dense row labels **13/15 Regular**, supporting text **12/16**, captions **11/16**; the RETHINK wordmark is **22/28 Regular**.
- Keep Home Apps allowance fraction at the same size/weight as its adjacent card headings. Align the app name plus metadata as a block within the icon height; allow rows to expand under larger font settings.
- Avoid unnecessary card padding and oversized action glyphs while maintaining reachable touch targets and responsive layouts.
- Validate 320–390px widths, larger text, dark/light/black themes, screen readers, focus order and contrast **natively** before merging.

**Why:** Better visual grouping without changing familiar product identity. **Tradeoff:** Dense screens can become less readable with large fonts unless rows reflow.

## Reported UX problems in the original Android app

These are **owner-observed problems in the original Rethink Android UI**, not merely aesthetic preferences or issues reproduced by this browser prototype. They are presented as **reports requiring reproduction**, since the installed Android build/channel, device configuration and screenshots of the failures have not been verified here.

### Bug A — Wi-Fi SSID identifier editor hides essential actions (blocking)

| | Report |
| --- | --- |
| **Entry point** | RPN location/configuration → Wi-Fi SSID identifier / condition editor |
| **Steps to check** | Open the SSID identifier editor; enter an SSID; choose the relevant match/condition; try to find and activate **Add**, then **Save**. Repeat with the on-screen keyboard open and closed, scrolling through the dialog on a compact handset. |
| **Observed** | The buttons needed to add an SSID were hidden, leaving the user unable to add any identifier. |
| **Expected** | Add and Save remain discoverable, enabled when appropriate, reachable and visible above the keyboard or via an obvious scroll path. Adding a valid SSID places it in the configured list; saving persists it. |
| **Impact** | **Task-blocking:** an existing configuration capability is inaccessible through the visible interface. |
| **Acceptance check** | With the keyboard raised, font scaling enabled and a short viewport, the user can enter a new SSID, press Add, see it appear, and save/reopen the configured list using visible controls and Android Back. |

The pinned source defines distinct Add, Cancel and Save actions in [`RpnSsidContent.kt`](reference/android/app/src/main/java/com/celzero/bravedns/ui/compose/rpnconfig/RpnSsidContent.kt.txt), with input/validation in [`RpnSsidState.kt`](reference/android/app/src/main/java/com/celzero/bravedns/ui/compose/rpnconfig/RpnSsidState.kt.txt). This confirms the intended actions exist in the inspected snapshot, **not** that their controls are reachable on the reported device. The precise clipping/visibility cause is unconfirmed.

### Bug B — RPN bottom-navigation destination opens settings instead of RPN Home

| | Report |
| --- | --- |
| **Entry point** | Bottom navigation → **RPN** |
| **Steps to check** | From Home, Stats or Configure, tap the RPN tab. Repeat after opening an RPN configuration/settings page, switching away and tapping RPN again. Compare eligible/entitled and other account states in the relevant build/channel. |
| **Observed** | Tapping the RPN bottom tab repeatedly opened the RPN settings screen rather than the main RPN page/dashboard. |
| **Expected** | A primary RPN tab should reliably land on its main dashboard/location selection screen; settings remain accessible by an explicit settings control. Return navigation should not require a workaround through another tab. |
| **Impact** | **Navigation failure:** the primary tab's apparent destination and the actual destination disagree, obstructing routine RPN tasks. |
| **Acceptance check** | Tapping RPN from any ordinary screen leads to the primary RPN destination or a clearly labeled account/availability gate, not an unexpected settings child page. Back and tab switching preserve a predictable return path. |

The inspected pinned [`HomeScreenActivity.kt`](reference/android/app/src/main/java/com/celzero/bravedns/ui/HomeScreenActivity.kt.txt) contains entitlement-dependent bottom-tab routing, including a path to `rethinkPlusDashboardFragment`. That code does **not** reproduce or explain the owner-observed settings destination on its own. Verify the original installed version, navigation graph and runtime state before attributing a cause.

**Upstream prioritization:** These are more concrete, user-blocking issues than an optional visual redesign. They should be independently reproducible and, if confirmed, addressed as separate focused bug fixes. The prototype illustrates the intended UX direction; it does not itself demonstrate that these Android bugs are fixed.

## Suggested upstream approach

This prototype is a **discussion artifact, not a request to replace all Rethink screens at once**. Please consider **one narrow first step**, such as presenting recent blocked-app decisions with a direct explanation/drill-down from Home, while keeping existing settings/log destinations available. If maintainers prefer starting with navigation predictability or typography, those can be evaluated separately.

Proposed feedback questions:

1. Which, if any, parts align with Rethink's design direction and current Android architecture?
2. Would an activity-to-reason drill-down or persistent navigation be the most valuable first slice?
3. What privacy, accessibility, device-size, translation or maintenance constraints should shape a native implementation?
4. Are there existing issues/PRs to join instead of opening another implementation track?

## Review and validation plan

| Check | Evidence or remaining work |
| --- | --- |
| Interactive prototype | [Published GitHub Pages preview](https://wenli767.github.io/rethink-ui-prototype/) |
| Web build and navigation tests | [Passing run #52](https://github.com/wenli767/rethink-ui-prototype/actions/runs/52378402658) from source [8189c48](https://github.com/wenli767/rethink-ui-prototype/commit/8189c487bb609f1c7c3516a20637cc30b5ce8555) |
| Byte-identical build on main and Pages | [Reviewer record](CHECKLIST.md) |
| Before/after design comparison | Archived faithful V9 recreation versus current Chromium standalone screenshots above; matched task/fixture study still needed |
| Usability impact | **Not measured.** Compare task completion, mis-taps, number of steps and comprehension using matched states |
| Android implementation | **Not started by this proposal.** Verify real traffic, network boundaries, permissions, lifecycle, TalkBack, font scaling and OS navigation on device |
| Release acceptance | Owner has expressed positive feedback, but no formal Android release or upstream maintainer approval |

## Scope and provenance

- The prototype is an **offline, fictional-data simulation**. It neither implements native networking nor uses device permissions.
- Original Android references are owner-supplied captures with some identifiers masked and an unverified original build channel.
- Maintainers can inspect the implementation and interaction plan in [CHARTER.md](CHARTER.md), [UI_UX_REDESIGN_PLAN.md](UI_UX_REDESIGN_PLAN.md), [Rethink_UI_v1.6_Navigation_Plan.md](Rethink_UI_v1.6_Navigation_Plan.md) and [CHECKLIST.md](CHECKLIST.md).
- Related upstream discussions to check before implementation include [font scaling #3161](https://github.com/celzero/rethink-app/issues/3161), [WireGuard state colors #3109](https://github.com/celzero/rethink-app/issues/3109) and [log list UI #2892](https://github.com/celzero/rethink-app/issues/2892). These are topical overlaps, not verified duplicates.
- Preserve original licenses, channel-specific UI behavior and native Android semantics. Any accepted patch should be small, independently testable and agreed with maintainers first.
