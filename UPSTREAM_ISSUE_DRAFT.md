# Suggested upstream issue (copy into celzero/rethink-app)

**Title:** UI/UX proposal: discuss a clearer Home activity-to-decision workflow (interactive prototype)

## Summary
I've made an optional, interactive UI concept for Rethink Android. It keeps the existing five main destinations and Rethink's visual language while exploring a more compact Home status overview, recent Allowed/Blocked activity, direct decision drill-down, and clearer return navigation.

- **Try the interactive prototype:** https://wenli767.github.io/rethink-ui-prototype/
- **Detailed proposal, tradeoffs and archived screenshots:** https://github.com/wenli767/rethink-ui-prototype/blob/main/UI_UX_PROPOSAL.md
- **Single-file HTML:** https://github.com/wenli767/rethink-ui-prototype/blob/main/rethink-standalone.html

## Two usability bugs observed in the original Android app

These are problems I encountered in the **existing Android UI**, not issues caused by the web prototype. Device/build details and independent reproduction are still needed.

**1. Wi-Fi SSID identifier editor: Add/Save actions hidden (task-blocking).** Open the RPN Wi-Fi SSID identifier editor, enter an SSID and attempt to add it. The necessary buttons were hidden, so no SSID could be added. Expected: Add and Save must be visible/reachable even when the keyboard is showing or the screen is short, and adding an SSID should show it in the list. The inspected Android source declares these actions, but their visibility on the affected device has not been verified.

**2. RPN bottom tab: opens settings instead of the RPN main screen.** From another tab, tap RPN. In the reported original app this repeatedly went to RPN settings instead of the main RPN dashboard/location screen. Expected: the RPN primary tab takes users to the primary destination; settings must be a deliberate secondary action. The inspected Android source has entitlement-dependent routing, so account state/build differences need checking before diagnosing the cause.

These two issues merit separate, focused bug reports or fixes if maintainers can reproduce them; they need not wait for a broader redesign. Detailed reproduction steps, acceptance criteria and relevant source links are in the [proposal](https://github.com/wenli767/rethink-ui-prototype/blob/main/UI_UX_PROPOSAL.md).

## Problem and proposed first step
When investigating blocked traffic, the path between protection status, recent activity, the specific app/request, and its rule can be hard to trace without changing screens. I propose discussing **a single incremental improvement first**: a clearer recent blocked-app entry on Home that opens its reason/detail screen, while preserving the existing Stats, logs and configuration routes.

The broader prototype also explores:
- Compact, readable DNS/proxy/firewall status.
- Joined Allowed/Blocked, Apps/Domain/Network/DNS, time and graph/list controls.
- Persistent five-tab navigation on ordinary pages; visible Back on child pages; dismissible sheets for short choices.
- Consistent Roboto typography, original iconography and responsive scaling.

These are **proposals**, not a request to replace Rethink's whole UI. I'm happy to split any useful part into a smaller issue or native PR, based on maintainers' preferences.

## Evidence and limitations
The proposal compares screenshots of the **faithful V9 web recreation (before)** against the **current redesigned standalone (after)**, with rationale and tradeoffs for each change. Original Android captures are linked only as historical provenance. The live link is the interactive version of the proposed design. The web prototype uses fictional data and does not operate Android VPN, DNS, firewall, subscriptions or permissions. Chromium UI checks passed, but comparative usability measurements, handset accessibility testing and native feasibility remain open.

## Questions for maintainers
1. Is a Home recent-activity-to-reason drill-down worth pursuing, or is an existing issue already tracking this?
2. Which constraints or existing UI plans should guide it?
3. Would you prefer a focused design/behavior specification before an Android implementation?

Thank you for considering it.