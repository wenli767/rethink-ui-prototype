# Rethink UI · current handoff

**Next — Implementer (AI Studio).** Address the confirmed visual defects below, preserving the screens already close to Android. Do not start a broad redesign. After the targeted fixes, regenerate captures and return the reviewer to the affected pairs.

**V3 visual review.** Reviewed all 26 matching Android WebP / Chromium PNG pairs at comparable content width. Baseline: [screenshots-v3](https://github.com/wenli767/rethink-ui-prototype/tree/screenshots-v3/verification/captures), source commit [9625b865](https://github.com/wenli767/rethink-ui-prototype/commit/9625b865df26c4122cf641d8b1db5c1a786767ce), main review revision [90bb770](https://github.com/wenli767/rethink-ui-prototype/commit/90bb770eed208cba9251fb1dea45951d2ff4a2ed). [Capture run 52057190510](https://github.com/wenli767/rethink-ui-prototype/actions/runs/52057190510) passed. The v3 manifest and standalone blob are fresh. All 26 Android originals changed from v2; all 26 generated PNGs and the standalone HTML are identical to v2. V3 therefore exposes more of the Android reference, but does not contain a new prototype render. Ignore fictional values and Android system bars; compare only overlapping regions of scrolling captures.

## Visual outcomes

**Substantially similar in the visible overlap (7):** `configure`, `dns`, `dns-blocklists`, `home-mode`, `home-paused`, `home-stopped`, `proxy`.

**Materially deficient (18):** `about`, `anti-censorship`, `apps`, `blocked-apps`, `blocked-domains`, `firewall`, `firewall-universal`, `home-allowed`, `home-allowed-alt`, `home-blocked`, `home-interval`, `logs-network`, `network`, `rpn-account`, `rpn-dashboard`, `rpn-location`, `rpn-purchase`, `settings`.

**Incomplete evidence (1):** `stats`. The visible top sections are broadly similar, but the 780px render does not cover the lower ranking sections visible in the long Android capture. Do not mark the full Stats screen verified from this pair.

## Needs implementation

1. **Home — `home-allowed`, `home-allowed-alt`, `home-blocked`:** Show both Allowed and Blocked totals; v3 shows only the selected total. Replace letter avatars in the blocked-app stack with app icons and the correct overflow treatment. Preserve the original chart and card hierarchy.
2. **Home interval — `home-interval`:** Match the original app-icon/name/connection-count row and its single status-colored total. V3 substitutes letter avatars and displays two colored totals per row.
3. **Apps and blocked lists — `apps`, `blocked-apps`, `blocked-domains`:** Restore the Android row content and density: app icons, names, state/usage details, per-network controls, domain attribution, blocking reason and age. V3 replaces several of these with letter avatars, abbreviated package/count text or generic Background labels, and compresses the rows.
4. **Network logs — `logs-network`:** Restore the original app identity, address, protocol, timestamp, country flag, status indicator and disclosure layout. V3 omits or rearranges several of these fields.
5. **Shared settings rows — `anti-censorship`, `firewall`, `firewall-universal`, `network`, `settings`:** Increase the affected text scale and row spacing to reproduce Android wrapping. Anti-censorship Strategy begins too early; Firewall descriptions wrap too few lines; Universal Firewall has incorrect rule icons, a one-line UDP rule where Android wraps, and a clipped final rule; Network uses the wrong top action icon and exposes Traffic Scope too early; Settings reaches Logs too early.
6. **RPN — `rpn-dashboard`, `rpn-location`, `rpn-account`, `rpn-purchase`:** Restore the dashboard's detailed location cards and floating-control placement, remove the bottom app navigation absent from the original dashboard, restore the location banner and connection summary before Actions, and match the plan card's large tier/status/date hierarchy. Correct the dolphin/footer placement on Account and Purchase.
7. **About — `about`:** Remove the extra Start guided tour card, which is absent from the Android reference.

## Interaction checks

This pass was visual only. No navigation, state-change, dialog or control-handler interactions were exercised. Keep interaction verification separate from screenshot findings.

[Handoff rules](AGENTS.md) · [Verification guide](verification/README.md) · [Earlier reviews](https://github.com/wenli767/rethink-ui-prototype/blob/bf41b1c255ec9c1a6228b647377dc57ce4b67fc0/CHECKLIST.md)
