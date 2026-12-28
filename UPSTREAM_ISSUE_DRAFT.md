# Copyable upstream design-feedback issue (not submitted)

**Suggested title:** RFC: clearer Home blocked-activity investigation and navigation (interactive UX proposal)

## Purpose

I'd appreciate maintainer feedback on a UI/UX RFC before attempting native Android changes. The first proposed, **independently reviewable** improvement is a clear path from a recently blocked app/request to the **individual event's reason and applicable rule**, without losing the selected time range or filters.

**Links**
- [Full UX Design RFC — annotated before/after prototype screenshots, navigation tree, user flows, tradeoffs and acceptance criteria](https://github.com/wenli767/rethink-ui-prototype/blob/main/UI_UX_PROPOSAL.md)
- [Live interactive prototype (fictional data)](https://wenli767.github.io/rethink-ui-prototype/)
- [Tested standalone HTML](https://github.com/wenli767/rethink-ui-prototype/blob/main/rethink-standalone.html)
- [Preserved faithful recreation baseline](https://github.com/wenli767/rethink-ui-prototype/releases/tag/v0.1.0)

## Current problem and proposed first slice

Rethink provides rich logs, firewall and proxy settings, but understanding and acting on a *specific* blocked request may require moving between screens. The proposal places recent activity near the Home protection status and makes a single blocked event, its source and rule easier to reach.

**Important prototype limitation:** the current proposed Home groups **Apps** activity by app, and tapping that row opens general app details; this does **not yet** expose the exact blocked event's reason. Network/DNS event rows have a distinct event-detail route. The RFC specifies the **desired native event-level path** and identifies the unresolved interaction choice.

A useful first implementation could focus only on a recent-block-to-decision-detail path, retaining full logs, Stats and existing settings. Other design ideas (a compact dashboard, list/graph choices and standardized Back/sheet behavior) are **optional separate steps**, not a demand for a full redesign.

## Evidence and limitations

The RFC compares screenshots of a faithful web recreation with screenshots of the proposed web design, pinned to their historical revisions. It includes navigation and SSID user-flow diagrams. The standalone simulates offline data; it has no real VPN/firewall, device access, payment or permission behavior. Chromium regression checks have passed, but **no controlled usability comparison or Android device validation** establishes a user benefit.

## Questions

1. Is the blocked-activity-to-specific-reason journey useful to pursue, or already covered by an issue/PR?
2. Should a grouped app tap show a list of its requests, or should a separate event control handle that drill-down?
3. What native log availability, rule-scope, lifecycle, entitlement or accessibility constraints should govern a focused implementation?

## Related reports (separate issues, not part of this RFC's first patch)

Two **owner-reported but not independently reproduced** UX bugs are documented as *separate draft reports*, to avoid merging unrelated triage into this design discussion:
- [RPN SSID Add/Save actions hidden](https://github.com/wenli767/rethink-ui-prototype/blob/main/proposal/UPSTREAM_BUG_SSID_DRAFT.md)
- [RPN bottom tab opens settings instead of dashboard](https://github.com/wenli767/rethink-ui-prototype/blob/main/proposal/UPSTREAM_BUG_RPN_DRAFT.md)

**Status:** Draft only. No issue, pull request or maintainer contact has been initiated.