# Rethink UI · current handoff

**Next — Implementer (AI Studio).** Implement step 1 of the [v1.6 navigation plan](Rethink_UI_v1.6_Navigation_Plan.md) in the synced workspace: tab histories, persistent shell, visible child headers and stale-draft safeguards. Continue with steps 2–4 and their four scope-preserving review corrections. Keep the verified sheet fixes; do not change route classifications or dashboard design.

## v1.6 · Navigation in progress

**Reviewed and fixed.** Audited the v1.5 route and layer inventory at `86195c1`. Shared sheets now dim the entire viewport once, isolate background controls and provide ×, drag, outside dismissal and Back. Large sheets leave a visible strip of background. Back from Orbot's app picker returns to Orbot. The [plan](Rethink_UI_v1.6_Navigation_Plan.md) records the technical review and page-by-page controls.

**Second review incorporated into the plan (2026-12-27).** F-1 rule-import scope, F-2 parked-draft conflicts, F-3 scoped log investigation and F-4 post-activation RPN history are now explicit implementation requirements and acceptance checks. F-5 shared sheet behavior and F-6 Orbot double-dismiss remain resolved. This update changed documentation only, not React source or standalone HTML; previously recorded runtime verification remains the applicable evidence.

**Verified locally.** Clean dependency install, type checking, build, byte comparison and the expanded standalone Chromium suite passed on HTML blob `55f2fa1a4d6985f1a90acf0853d01af64c4a85ba`. Checked all three theme scrims, one active tint, inert tabs, focus restoration, touch and keyboard exits and the Orbot return path. Additional reduced-motion checks covered 320 × 568, 390 × 780, 780 × 360 and 800 × 900. No screenshots generated.

**Needs implementation.** Steps 1–4 remain open, including tab persistence, page conversions, draft semantics and final owner review. The standalone still carries the v1.5 version label during this first change. No v1.6 release, Android changes, native verification or upstream submission yet.

## v1.5 · Home activity

Home now groups DNS with Apps and firewall rules with proxy health. It opens on a one-hour blocked list. Switch categories, inspect entries, try a temporary app action and swipe to compare the two series. The original charts remain available by tapping the graph. See the [redesign plan](UI_UX_REDESIGN_PLAN.md) for the independent fork and upstream proposal.

**Verified locally.** Type checking, production build and the standalone Chromium checks passed on HTML blob `e149c38a600aa7b6e7a9f364607b7bc0853859fb`. Tested list counts, graph totals, four ranges, touch and keyboard paging, temporary decisions, undo, expiry, details and return paths, three themes, empty history and logging off. Checked horizontal fit and graph alignment from 320 to 800 CSS pixels. No screenshots generated.

**Limits.** This is a simulation. Available event history can be shorter than a week. Native feasibility, owner approval and comparative usability results are pending. The historical V9 review applies only to v0.1.0. Standalone generation is now local.

## Accepted baseline · v0.1.0

The owner approved the V9 recreation with the minor differences below. Compare future design changes with [the accepted UI](https://github.com/wenli767/rethink-ui-prototype/tree/screenshots-v9/verification/captures). Keep the release and capture tags fixed.

**Build and visual review.** [Run 52069199697](https://github.com/wenli767/rethink-ui-prototype/actions/runs/52069199697) built [33b3498](https://github.com/wenli767/rethink-ui-prototype/commit/33b3498a596cd00bec00d69b0455fd19e169050f) and published [screenshots-v9](https://github.com/wenli767/rethink-ui-prototype/commit/2d61ea96f45d73a151e63c7df79ac55c1d78a7b0). The [V9 review](https://github.com/wenli767/rethink-ui-prototype/blob/f452dcf12cc89a7622ac18d51c6d0058046f0d7e/CHECKLIST.md) found all 26 primary screens substantially similar in the visible overlap. All 26 image pairs and five supplemental captures are present. The standalone HTML matches the manifest blob `0becc68c6b325cecfd8fb5af15a35cac255abde4`.

**Interaction checks.** The assertions in `tests/fidelity.cjs` passed at 390 × 780 in Chromium using a local HTTP server for the committed standalone HTML at `f452dcf`. Only the server and browser launch setup changed for this run. Coverage included navigation and return paths, protection and permissions, app and firewall controls, DNS and proxy settings, RPN, logs, Stats, backup and restore, and temporary rule expiry.

## Accepted visual limits

- Some app artwork in Apps, Blocked Apps/Domains and Network Logs remains generic rather than exact Android artwork. This is a minor fidelity difference; the primary row structures and information hierarchy match.
- The unknown-source rule icon in `firewall-universal` still differs from Android's unknown-app symbol.
- `rpn-tab.png` captures the root RPN tab separately from the full-screen Home-card dashboard. There is no exact Android screenshot of this root-tab variant, so it has no direct one-to-one reference comparison. The shared dashboard content is broadly consistent with `rpn-dashboard.webp`.
- `configure`, `dns` and `rpn-location` are scrolling captures; only the visible overlapping portions are evidenced.
- The last two countries in Stats appear in reverse order because their fictional counts are tied.

[Handoff rules](AGENTS.md) · [Verification guide](verification/README.md)
