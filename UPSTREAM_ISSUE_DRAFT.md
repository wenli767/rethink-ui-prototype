# Suggested upstream issue (copy into celzero/rethink-app)

**Title:** UI/UX proposal: discuss a clearer Home activity-to-decision workflow (interactive prototype)

## Summary
I've made an optional, interactive UI concept for Rethink Android. It keeps the existing five main destinations and Rethink's visual language while exploring a more compact Home status overview, recent Allowed/Blocked activity, direct decision drill-down, and clearer return navigation.

- **Try the interactive prototype:** https://wenli767.github.io/rethink-ui-prototype/
- **Detailed proposal, tradeoffs and archived screenshots:** https://github.com/wenli767/rethink-ui-prototype/blob/main/UI_UX_PROPOSAL.md
- **Single-file HTML:** https://github.com/wenli767/rethink-ui-prototype/blob/main/rethink-standalone.html

## Problem and proposed first step
When investigating blocked traffic, the path between protection status, recent activity, the specific app/request, and its rule can be hard to trace without changing screens. I propose discussing **a single incremental improvement first**: a clearer recent blocked-app entry on Home that opens its reason/detail screen, while preserving the existing Stats, logs and configuration routes.

The broader prototype also explores:
- Compact, readable DNS/proxy/firewall status.
- Joined Allowed/Blocked, Apps/Domain/Network/DNS, time and graph/list controls.
- Persistent five-tab navigation on ordinary pages; visible Back on child pages; dismissible sheets for short choices.
- Consistent Roboto typography, original iconography and responsive scaling.

These are **proposals**, not a request to replace Rethink's whole UI. I'm happy to split any useful part into a smaller issue or native PR, based on maintainers' preferences.

## Evidence and limitations
The linked proposal displays genuine Android screenshots beside **historical V9 prototype screenshots**, clearly labeled; the **live link shows the latest redesign**. The web prototype uses fictional data and does not operate Android VPN, DNS, firewall, subscriptions or permissions. Chromium UI checks passed, but comparative usability measurements, handset accessibility testing and native feasibility remain open.

## Questions for maintainers
1. Is a Home recent-activity-to-reason drill-down worth pursuing, or is an existing issue already tracking this?
2. Which constraints or existing UI plans should guide it?
3. Would you prefer a focused design/behavior specification before an Android implementation?

Thank you for considering it.