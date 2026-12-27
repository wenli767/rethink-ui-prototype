# Rethink UI redesign plan

[Charter](CHARTER.md) · [Current handoff](CHECKLIST.md) · [Android implementation plan](https://github.com/wenli767/rethink-app/blob/main/UI_UX_REDESIGN_PLAN.md)

## 1. Preserve a comparison point

Keep [v0.1.0](https://github.com/wenli767/rethink-ui-prototype/releases/tag/v0.1.0) fixed. It reproduces the reviewed Android UI. Use the same scenario, viewport, theme and initial state for each comparison. Start with capturedHome, which has RPN active in both versions. The running scenario in v1.5 includes additional fictional traffic.

## 2. Review Home first

The v1.5 experiment puts app status alongside DNS and exposes the last hour of activity on Home. Test whether users can identify a blocked app, inspect a DNS decision, reverse a temporary action and compare allowed and blocked activity without losing context.

| Task | Start | Evidence to collect |
| --- | --- | --- |
| Find a recent blocked app and allow it briefly | Blocked traffic present, no exception | Taps, target app, expiry and undo |
| Explain a blocked DNS request | Same known request | Route to its reason and return to the same filter |
| Compare traffic over time | Same category and window | Correct totals, distinction between decisions and time to answer |
| Check proxy health and return | Active and idle RPN locations | Correct status and preserved navigation |

Record results for both versions. Note unsupported tasks explicitly. Avoid claiming improvements without measurements. Check stopped, offline, empty and logging-disabled states as well as compact screens and light, dark and black themes.

## 3. Iterate by task

Follow the [v1.6 navigation plan](Rethink_UI_v1.6_Navigation_Plan.md) for the v1.5 audit, page assignments, bottom sheets, standardized controls and acceptance checks. The [handoff](CHECKLIST.md) tracks which changes have reached the standalone build.

Use findings to refine Home, then prioritize connected workflows across Apps, Firewall, DNS, VPN and Proxy, Network, logs and settings. Preserve advanced paths. Keep each change small enough to evaluate independently. Maintain one offline HTML build and use [local checks](verification/README.md). No recurring screenshot jobs or generated image sets.

## 4. Share a design proposal when approved

Prepare a GitHub Pages comparison of two pinned HTML versions. Provide a switch between original and proposed views, matched fictional scenarios and isolated storage so one version cannot overwrite the other. Keep the app itself free of comparison controls. Offer standalone downloads. Check phone and desktop access before sharing. This deployment is a future step.

After owner approval, search [upstream issues](https://github.com/celzero/rethink-app/issues) for the same problem. Use the relevant open issue or propose one focused change. Include a short task walkthrough, comparison link, measured differences, tradeoffs, accessibility notes, retained behavior and open questions. Ask which parts fit the maintainers’ direction before major native work.

## 5. Hand off native changes

Document the selected interactions, affected Compose screens, data needs and exceptions in the Android fork. Keep the fork viable independently. For changes welcomed upstream, prepare one focused native pull request per agreed improvement. Each commit should reference the open issue as described in the [upstream guide](https://github.com/celzero/rethink-app#development). Keep the web simulation and fork-only changes out of those patches. Validate on Android before making claims about real traffic, security or device behavior.
