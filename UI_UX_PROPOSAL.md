# Rethink for Android — UI/UX proposal

**Status:** Interactive design proposal for maintainer feedback; not an Android implementation or approved upstream roadmap.  
**Prototype:** [Live interactive preview](https://wenli767.github.io/rethink-ui-prototype/) · [Single-file HTML](rethink-standalone.html)  
**Source:** [Prototype repository](https://github.com/wenli767/rethink-ui-prototype) · [Original Rethink Android repository](https://github.com/celzero/rethink-app)  
**Prepared:** 2026-12-28. The live preview reflects the latest published main build, while the archived captures below intentionally show *earlier*, explicitly labeled states.

## Why propose this

Rethink has sophisticated DNS, firewall, app and routing controls. The design hypothesis is that users should be able to answer four frequent questions on Home without navigating unrelated settings:

1. Am I protected, and which DNS/proxy paths are active?
2. What was allowed or blocked recently?
3. Why did a specific app, domain or connection get that decision?
4. Can I inspect or temporarily change the appropriate rule without losing my place?

This is a usability proposal, **not a claim of objectively improved performance or task times**. A browser simulation cannot validate VPN/firewall behavior, Android lifecycle, purchases, permissions or production accessibility.

## Visual evidence and comparison

The screenshots linked here are genuine, already archived in this repository. **The v0.1.0 capture is a historical baseline, not a screenshot of today's updated prototype.** Open the live preview for the latest state.

| Original Android capture | Historical web reproduction (V9 baseline) |
| --- | --- |
| ![Original Android Home, blocked activity](reference/captures/home-blocked.webp) | ![Historical V9 reproduction of blocked Home](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/screenshots-v9/verification/captures/home-blocked.png) |
| ![Original Android RPN dashboard](reference/captures/rpn-dashboard.webp) | ![Historical V9 reproduction of RPN dashboard](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/screenshots-v9/verification/captures/rpn-dashboard.png) |
| ![Original Android configuration view](reference/captures/configure.webp) | ![Historical V9 reproduction of Configure](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/screenshots-v9/verification/captures/configure.png) |

- [Latest Home and navigation: open the interactive preview](https://wenli767.github.io/rethink-ui-prototype/). The present design differs from the V9 captures, especially on Home.
- [Original Android screenshot collection](reference/captures/README.md) identifies source states. Exact original build/release channel was not verified.
- [Preserved V9 screenshot archive](https://github.com/wenli767/rethink-ui-prototype/tree/screenshots-v9/verification/captures) is useful for historical visual comparisons.
- The screenshots are not proof that the proposal improves usability. Equivalent-task study and handset comparisons are still needed.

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
| Comparison against original UI | Archived Android and V9 screenshots above; latest revision needs new matched captures |
| Usability impact | **Not measured.** Compare task completion, mis-taps, number of steps and comprehension using matched states |
| Android implementation | **Not started by this proposal.** Verify real traffic, network boundaries, permissions, lifecycle, TalkBack, font scaling and OS navigation on device |
| Release acceptance | Owner has expressed positive feedback, but no formal Android release or upstream maintainer approval |

## Scope and provenance

- The prototype is an **offline, fictional-data simulation**. It neither implements native networking nor uses device permissions.
- Original Android references are owner-supplied captures with some identifiers masked and an unverified original build channel.
- Maintainers can inspect the implementation and interaction plan in [CHARTER.md](CHARTER.md), [UI_UX_REDESIGN_PLAN.md](UI_UX_REDESIGN_PLAN.md), [Rethink_UI_v1.6_Navigation_Plan.md](Rethink_UI_v1.6_Navigation_Plan.md) and [CHECKLIST.md](CHECKLIST.md).
- Related upstream discussions to check before implementation include [font scaling #3161](https://github.com/celzero/rethink-app/issues/3161), [WireGuard state colors #3109](https://github.com/celzero/rethink-app/issues/3109) and [log list UI #2892](https://github.com/celzero/rethink-app/issues/2892). These are topical overlaps, not verified duplicates.
- Preserve original licenses, channel-specific UI behavior and native Android semantics. Any accepted patch should be small, independently testable and agreed with maintainers first.
