# RFC: Rethink Android — UI/UX and navigation proposal

**Status:** For maintainer feedback; no upstream approval, native implementation commitment or formal release. **Date:** 2026-12-28.  
**Decision requested:** Which narrowly scoped changes should be pursued first, and what Android/channel constraints must they respect?  
**[Interactive proposed prototype](https://wenli767.github.io/rethink-ui-prototype/)** · **[Tested standalone HTML](rethink-standalone.html)** · **[Faithful recreation baseline](https://github.com/wenli767/rethink-ui-prototype/releases/tag/v0.1.0)** · **[Detailed navigation inventory](Rethink_UI_v1.6_Navigation_Plan.md)** · **[Current CI review](CHECKLIST.md)**

> **Evidence key:** **Observed** = owner's report about the installed original Android app, unverified here; **Recreated** = archived V9 faithful web baseline; **Implemented in prototype** = behavior checked in source/Chromium, not native Android; **Proposed for Android** = desired behavior requiring maintainer agreement and implementation; **Unverified** = no controlled user study or Android reproduction. No usability statistics, user interviews or product requirements are invented.

## 1. Executive summary

Rethink provides DNS, firewall, network visibility and advanced routing. This RFC proposes improving **discoverability of recent activity, navigation predictability and access to essential actions** without removing existing power-user capabilities or rebranding the app.

The strongest candidate changes are:

1. **Blocked-traffic investigation:** show recent activity on Home and lead from an individual decision to its cause, owning app and applicable rule. **A complete event-to-reason path is proposed, not yet demonstrated by Home's grouped app rows.**
2. **Reliable navigation:** keep five primary tabs available on ordinary pages, give children a visible Back path, use sheets for short choices and preserve tab-local context.
3. **Action reachability:** make Wi-Fi SSID **Add / Save** actions accessible even with the keyboard open, and make the RPN tab's destination intelligible and repeatable. These two are **owner-reported original Android problems**, not independently diagnosed causes.
4. **Coherent status and activity presentation:** compact, neutral-first Home cards, labeled proxy health, switchable activity list/graph, consistent Roboto roles and accessible states.

**Non-goals:** replace the complete Android UI, remove the existing logs/Stats/advanced configuration, change firewall or subscription semantics, bypass permissions, introduce real networking in the website, or claim measured usability gains. A proposal screenshot is not an Android bug fix.

## 2. Context, users, evidence and constraints

**Users and tasks, not invented personas:** a user verifying protection, a user diagnosing an unexpected block, a user configuring RPN per-location Wi-Fi conditions, and an experienced user moving among detailed settings. These are **task categories**, not findings from user interviews.

**Available evidence:** owner-reported UX failures; [original Android captures](reference/captures/README.md) of uncertain build/channel; [archived V9 recreation screenshots](https://github.com/wenli767/rethink-ui-prototype/tree/screenshots-v9/verification/captures); current React/TypeScript source and simulated interaction tests; and the [published GitHub Pages preview](https://wenli767.github.io/rethink-ui-prototype/). The published HTML was tested in [Actions #52](https://github.com/wenli767/rethink-ui-prototype/actions/runs/52378402658) from source [8189c48](https://github.com/wenli767/rethink-ui-prototype/commit/8189c487bb609f1c7c3516a20637cc30b5ce8555); the tested standalone and Pages file shared Git blob SHA `c83f967b83bbc34e50628aaa797b2e635f52952c`.

**Constraints:** preserve Android-native behavior and the five known root destinations, original icons/status vocabulary and advanced paths. Respect entitlement, alpha/build variant, Play/F-Droid differences, permissions, data privacy, partial history, restoration, large font sizes and Android Back. The simulation uses fictional data and cannot validate production VPN/DNS/firewall, OS keyboard or actual subscription handling.

## 3. Visual design — faithful recreation versus proposal

**Current published design (2026-12-28):** After the pinned screenshots below were captured, the owner approved and the project implemented a further Home layout refinement: larger single-line title/status/uptime, 86px DNS/Apps and 102px Rules/RPN rows, a 354px internally scrolling Activity panel, a 70px Stop-controls row, and aligned Universal rules metrics with subtle separators. This version passed [GitHub Actions run #52401580837](https://github.com/wenli767/rethink-ui-prototype/actions/runs/52401580837), and the updated [live preview](https://wenli767.github.io/rethink-ui-prototype/) was checked in a fresh browser. The implementation contract is in [CHARTER.md](CHARTER.md#owner-approved-home-balance--2026-12-28--ci-and-reviewer-verified--handset-review-pending). **The pinned "after" screenshot in the following comparison is from the previous tested version** and has not yet been replaced by a newly reviewed capture. Owner handset visual acceptance remains pending; the design and UX hypotheses are not automatically validated by passing browser tests.


**What is compared:** the *web recreation of the original interface* (archived V9, before) and *our redesigned web proposal* (after). **Neither column is an Android device screenshot.** Both were captured at a 390 × 780 CSS-pixel browser viewport; the first Home pair uses an RPN-active `capturedHome` scenario. Graph fixtures differ; do not compare numeric totals as a controlled usability result.

**Pinning:** V9 captures are linked to their preserved source commits; the proposed captures are linked to the commits containing the PNGs. All source image files are also in [proposal/captures](proposal/captures/). These are static evidence of the 2026-12-28 proposal, even if the live preview changes later.

### 3.1 Home — status cards and recent blocked apps

| Before: faithful V9 recreation | After: proposed compact Home |
| --- | --- |
| ![V9 recreation with large status and activity dot grid](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/1899659b0abc837eb0c835b6fe16cdf752ce99f8/verification/captures/home-blocked.png) | ![Current proposed Home with grouped recent blocked apps](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/9be2bb026c96a727a593c767345a33058729aa56/proposal/captures/proposed-home-matched-recreation.png) |

**Annotations / justifications:**

1. **Header:** from stacked brand/status to a single-line wordmark, protection and uptime. *Hypothesis:* make current protection state easier to scan. *Risk:* narrow screens and long localization may require wrapping.
2. **Cards:** compact DNS, apps, rules and proxy-health grouping replaces more vertically separated summaries. Active proxy labels and labeled Active/Idle/Failing/Stopped counts retain a way to inspect deeper configuration. *Risk:* a compact dashboard must not hide faults or become the only diagnostics surface.
3. **Activity panel:** direct Allowed/Blocked, category and time controls replace the old Home dot-grid emphasis. *Hypothesis:* fewer screen transitions to find a recent block. *Risk:* added density and action ambiguity.
4. **Rows:** icons, event counts, timestamps and a temporary app-level action are co-located. **Implemented prototype limitation:** grouped **Apps** rows open general app details, **not a particular blocking event's reason**. Network/DNS event rows have event-specific detail routing. The next native step is specified in [Flow A](#flow-a-investigate-a-blocked-decision).

For another fictitious traffic set, see [the populated running-state Home](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/5e0154e989f7fb79254e8e2ce704577001738f9f/proposal/captures/proposed-home-activity-list.png).

### 3.2 Home — dot grid versus list/line graph

| Before: faithful V9 chart | After: proposed 1-hour graph |
| --- | --- |
| ![V9 Home Blocked dot-grid activity](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/1899659b0abc837eb0c835b6fe16cdf752ce99f8/verification/captures/home-blocked.png) | ![Proposed 1-hour Allowed and Blocked time-series graph](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/5e0154e989f7fb79254e8e2ce704577001738f9f/proposal/captures/proposed-home-activity-graph.png) |

**Annotations / justifications:** (1) list/graph is an explicit switch rather than another root screen; (2) selected category and 10m/1h/24h/1w time window are directly visible; (3) solid blue Allowed and dashed pink Blocked distinguish series beyond color; (4) totals are **distinct apps/domains** but **connection/DNS event counts** for those categories, and their totals may overlap. **Known caveat:** plotted bucket counts need not add up to distinct-window totals; partial history must be disclosed. The claim that this makes trends easier to interpret is a **testable hypothesis**, not a measured improvement.

### 3.3 What was deliberately retained

The original-style [RPN dashboard (before)](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/2b9eb2e85f3d3ae5eda28e579a32620c5654da73/verification/captures/rpn-tab.png) and [current RPN root (after)](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/9be2bb026c96a727a593c767345a33058729aa56/proposal/captures/proposed-rpn-root.png) are intentionally similar. So are [Configure before](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/17d09bf60b4609c49a42d8c8de11886c78eeb8cc/verification/captures/configure.png) and [Configure after](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/9be2bb026c96a727a593c767345a33058729aa56/proposal/captures/proposed-configure-root.png). **We do not present these as visual before/after improvements.** They document preserved content and existing feature breadth. The proposed changes are to *navigation between* these pages, illustrated by the flows below; static root screenshots cannot establish return-path or keyboard fixes.

## 4. Information architecture — application flow tree

This is the **proposed primary navigation and representative task tree**, not an exhaustive inventory of 45+ routes. Refer to the [full screen/overlay matrix](Rethink_UI_v1.6_Navigation_Plan.md#page-inventory) for exceptional pages and variants. Root destinations persist across ordinary pages; child pages have a visible Back control; a bottom sheet is a temporary layer, not a root destination.

```mermaid
flowchart TD
  Shell["Application shell<br/>Five persistent primary tabs"]
  Shell --> Home["Home"]
  Shell --> Stats["Stats"]
  Shell --> RPN["RPN"]
  Shell --> Configure["Configure"]
  Shell --> About["About"]
  Home --> Status["Protection / DNS / rules / proxy status"]
  Home --> Recent["Recent Activity<br/>list / graph / range / category"]
  Recent --> AppDetails["Grouped app → App details"]
  Recent --> EventDetails["Individual DNS / network event → Event details"]
  Home --> Pause["Pause / Resume / modes"]
  Stats --> Reports["Time filters / reports / charts"]
  Reports --> Logs["Scoped logs / events"]
  RPN --> Eligibility{"RPN available / entitled?"}
  Eligibility -->|Valid or expired| Dashboard["Server / location dashboard"]
  Eligibility -->|Not entitled| Offer["Account / offer"]
  Eligibility -->|Alpha unavailable| Unavailable["Availability message"]
  Dashboard --> Location["Location details / automation"]
  Location --> SSID["Wi-Fi SSID list / editor"]
  Configure --> DNS["DNS / blocklists"]
  Configure --> Firewall["Firewall / rules"]
  Configure --> Apps["Apps / per-app rules"]
  Configure --> Proxy["Proxy / WireGuard / RPN entry"]
  Configure --> More["Logs / network / settings"]
  About --> Account["Manage RPN / support"]
```

**Routing invariants:** Changing tabs parks each tab's current route and local filters; tapping the active tab at depth returns to its root after any dirty-draft guard. Back dismisses the top sheet/dialog first, checks unsaved changes, and then returns one child step to the actual caller. A protected RPN offer can be an eligibility gate; it must not silently open an unrelated settings page. Onboarding and consequential dialogs are deliberate exceptions to persistent tabs.

## 5. Task flows — as-is, implemented, and intended

### Flow A: Investigate a blocked decision

| Stage | Actual or intended path | Evidence / gap |
| --- | --- | --- |
| Recreated baseline | Home blocked summary / graph → activity or Recently Blocked view → inspect app or domain | [V9 Home](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/1899659b0abc837eb0c835b6fe16cdf752ce99f8/verification/captures/home-blocked.png) and [baseline blocked-app screen](https://github.com/wenli767/rethink-ui-prototype/blob/screenshots-v9/verification/captures/blocked-apps.png); exact tap path varies by entry |
| Implemented in prototype | Home → **Apps category** → grouped app row → general app details. Home → **Network/DNS row** → associated event detail; graph tap opens general 24-hour activity details. | [HomeActivity.tsx](src/components/HomeActivity.tsx); no claim of individual reason from app row |
| **Proposed native end-to-end** | Home → choose the *specific* blocked request (optionally from a grouped app) → decision reason + responsible rule and scope → inspect rule or choose a clearly scoped temporary exception → return to prior filter/window | **Not yet implemented from the grouped app row**; needs domain/connection source linkage and native rule behavior |

```mermaid
flowchart TD
  H["Home: recent blocked activity"] --> Choice{"Tap grouped app or event?"}
  Choice -->|App summary| A["App's recent individual requests<br/>PROPOSED"]
  Choice -->|Individual event| E["Event details"]
  A --> E
  E --> Why["Decision + source + rule + scope<br/>PROPOSED as complete path"]
  Why --> Act{"Next action?"}
  Act -->|Inspect| Rule["Open applicable rule / settings"]
  Act -->|Temporary exception| Confirm["Confirm app / scope / duration"]
  Confirm --> Apply["Apply or undo; show expiry"]
  Act -->|None| Back["Back: restore filter / window / scroll"]
  Rule --> Back
  Apply --> Back
```

**Decision to resolve:** Should an app-group tap show recent requests first, or should a separate chevron expose individual events? A global app allow action must never be presented as changing only one DNS query. **Prototype reality:** app-level button labels include *Allow/Block (15 min)* and revoke/undo, but there is **no visible expiry countdown**; that remains a proposed native requirement.

### Flow B: RPN tab and location navigation

**Observed Android report:** tapping the bottom RPN tab opened RPN settings rather than the main dashboard on the owner's installed build; exact version, entitlement and runtime state were not independently reproduced. **Implemented prototype:** the RPN root shows a server dashboard for valid/expired entitlement, an offer otherwise, and an unavailable message on alpha builds; location settings are child routes. **Target:** primary RPN tab is predictable in every entitlement state and settings is an explicit secondary action.

```mermaid
flowchart TD
  T["Tap RPN in bottom navigation"] --> G{"Available in this build?"}
  G -->|No| U["Show clear unavailable message<br/>stay on previous tab"]
  G -->|Yes| Ent{"Subscription state?"}
  Ent -->|Valid / expired| D["RPN dashboard / locations"]
  Ent -->|Other| O["Clearly labeled RPN offer / recovery"]
  D --> L["Select location"]
  L --> S["Location settings / automation"]
  S --> B["Back → selected location"]
  B --> D
  O --> Return["Back → previous caller"]
```

**Acceptance:** A tab tap never lands unexpectedly in a settings child; alpha and entitlement gates remain explicit. Back, tab switching and successful recovery do not create duplicate root dashboards or reopen obsolete purchase screens. [RPN prototype route state](src/store/useAppState.tsx) is evidence for simulation only.

### Flow C: Add a Wi-Fi SSID identifier

**Observed Android report:** required Add/Save controls were hidden, making SSID addition impossible. There is no captured failure screenshot or installed-build metadata. The pinned Android snapshot **defines** Add/Cancel/Save controls, but does not prove they were visible on the reported device. The current web prototype has a separate tested SSID draft/add/save interaction ([Chromium test](tests/fidelity.cjs)); an on-device keyboard/IME layout test has **not** been run.

```mermaid
flowchart TD
  Location["RPN location detail"] --> WiFi["Enable Wi-Fi-only automation"]
  WiFi --> List["Edit SSIDs → SSID draft list"]
  List --> Add["Add SSID"]
  Add --> Input["Enter identifier + match type"]
  Input --> Valid{"Non-empty and not duplicate?"}
  Valid -->|No| Error["Inline error; keep input / keyboard accessible"]
  Error --> Input
  Valid -->|Yes| Draft["Add to visible draft list"]
  Draft --> Save{"Save or cancel?"}
  Save -->|Save| Persist["Persist changes and return to location"]
  Save -->|Cancel| Guard{"Unsaved changes?"}
  Guard -->|Yes| Decide["Keep editing / discard"]
  Guard -->|No| Location
  Decide -->|Keep| List
  Decide -->|Discard| Location
  Persist --> Verify["Reopen: identifier and match type intact"]
```

**Interaction contract:** the input, match type, **Add**, **Save** and Cancel must remain visually reachable with the soft keyboard displayed and after font enlargement; scrolling must be obvious when needed. Add modifies a draft, not the native rule store. Save commits once; duplicates and empty values show an accessible error. Back/cancel protects unsaved data. Deleting an entry must require the intended confirmation. Revalidate drafts if the underlying location or rules change.

### Flow D: Configure, child Back, and short-choice sheets

```mermaid
flowchart LR
  C["Configure root"] --> DNS["DNS settings child"]
  DNS --> Block["Blocklists / resolver child"]
  Block --> Sheet["Short choice → bottom sheet<br/>dimmed, focused, Close"]
  Sheet -->|Cancel / Back| Block
  Sheet -->|Apply valid selection| Block
  Block -->|Visible Back| DNS
  DNS -->|Visible Back| C
```

**Baseline problem (prototype v1.5 audit):** some children hid Back and some sheets obscured their own dismissal area. **Implemented web direction:** persistent bottom tabs, child Back, one active modal layer and on-screen Close; draft guards and per-tab route stacks. **Android acceptance:** visible, reachable controls; Back closes a sheet before its parent; entering from Home versus Configure preserves the correct caller; switching tabs and returning restores search, filter and scroll. The screenshots of unchanged Configure roots are **not** proof of this flow.

## 6. Screen-level behavior and data requirements

| Surface / action | Implemented web prototype | Proposed Android interaction contract | Data / dependency |
| --- | --- | --- | --- |
| Home protection | State, DNS, app/rule/proxy summaries | Do not obscure inactive, stopped, failing or offline status; disclose active proxy types only | Native service, resolver and tunnel health; no invented success state |
| Home filters | Allowed/Blocked; Apps/Domain/Network/DNS; list/graph; 10m/1h/24h/1w | Selected state, totals and range persist across drill-down and return; swipes optional | Event timestamps, decision, app, host, type; partial-history bounds |
| App activity row | Aggregated by app; opens general app information | Show grouped-versus-individual distinction; provide a reliable path to **one event's cause** | Stable event ID, app ID, decision source, rule scope and reason |
| DNS / network row | Opens associated event detail | Show applied rule, provenance and scope without conflating a single query with the whole app | DNS query/connection ID, app and rule lookup; missing/deleted event fallback |
| Temporary app action | Fifteen-minute simulated allow/block with revoke | Explain that the action changes future app-level matching, show expiry time, confirm risky scope, enable undo | Native rule precedence, remaining duration, persistence/restart policy — **TBD** |
| Activity chart | Per-bucket values; whole-window distinct counts for apps/domains | Disclose partial ranges; solid/dashed series; preserve selected range | Bucket semantics, history retention, deduplicated totals |
| RPN tab | Entitlement-aware root, separate location/settings child routes | A predictable dashboard or explicit offer/unavailable gate; preserve caller on Back | Play vs F-Droid entitlements; alpha restriction; subscription transitions |
| SSID editor | Draft list; Add, Save, delete, duplicate handling; dirty guard | Visible input and actions above keyboard/safe area or obvious scroll; accessible errors and save confirmation | SSID match type, location ID, permissions and concurrent changes |
| Bottom sheet | Dimmed single layer and visible dismissal controls | Focus trap/restore, outside/drag/Back dismissal according to action consequence; no changes on cancel | One modal owner and consistent Save/Apply policy |
| Child pages | Per-tab history and Back controls | Keep primary nav on ordinary pages, preserve draft and return to actual caller; exempt first launch/dialogs | Navigation stack, restored targets and lifecycle state |

**Do not silently repurpose underlying semantics:** universal vs per-app rules, DNS vs network logs, active vs idle proxies, Android subscription purchase actions and temporary vs persistent changes remain distinct. Exact native API/Compose components are **implementation decisions pending maintainer input**. Relevant existing Kotlin reference points are [RPN SSID Compose content](reference/android/app/src/main/java/com/celzero/bravedns/ui/compose/rpnconfig/RpnSsidContent.kt.txt), [SSID state](reference/android/app/src/main/java/com/celzero/bravedns/ui/compose/rpnconfig/RpnSsidState.kt.txt) and [Home bottom-nav routing](reference/android/app/src/main/java/com/celzero/bravedns/ui/HomeScreenActivity.kt.txt). These are pinned fork snapshots, **not proof** of the behavior of the owner's installed build.

## 7. Observed original Android UX bugs — independent fix candidates

These **owner-reported** issues should not be confused with shortcomings discovered in our web recreation. Version/channel/device, exact preconditions and original failure screenshots are **not available**. Their causes remain unverified, and the current web prototype does not establish that the native bugs are fixed.

### BUG-A: SSID Add/Save controls hidden — task blocked

- **Entry:** RPN location → Wi-Fi-only condition → SSID editor.
- **Reproduce:** On an affected original Android build, open editor, focus SSID input, choose match type, attempt Add and Save with keyboard open; then close keyboard, scroll and retry. Check compact layout, rotation and enlarged font.
- **Reported result:** required controls were hidden; no SSID could be added.
- **Expected:** input and Add/Save/Cancel remain discoverable and reachable; a valid entry appears in the draft; Save persists it; reopen confirms it.
- **Risk and test:** high for this workflow. Record build, channel, Android version, dimensions, keyboard/IME and a redacted screenshot or screen recording. Test empty/duplicate, canceled and successfully saved cases.
- **Do not assume root cause:** the inspected [Compose actions](reference/android/app/src/main/java/com/celzero/bravedns/ui/compose/rpnconfig/RpnSsidContent.kt.txt) exist; their on-device visibility was not reproduced.
- **Separate issue draft:** [SSID bug report](proposal/UPSTREAM_BUG_SSID_DRAFT.md).

### BUG-B: RPN primary tab opens settings instead of dashboard

- **Entry:** bottom-navigation RPN.
- **Reproduce:** From Home, Stats and Configure tap RPN; repeat after opening a location/settings child, switching away and returning. Record alpha build/entitlement/current selection.
- **Reported result:** RPN bottom tab repeatedly led to a settings page, not the main RPN/location screen.
- **Expected:** explicit dashboard for eligible users; clear offer or availability gate otherwise; secondary settings entered by deliberate tap; a reliable Back path.
- **Risk and test:** disrupts a primary navigation task. Record installed build/channel, account state, root/child route IDs and sanitized video. Verify app start, resumed state and repeated tab selection.
- **Do not assume root cause:** [pinned Android navigation](reference/android/app/src/main/java/com/celzero/bravedns/ui/HomeScreenActivity.kt.txt) includes entitlement-dependent dashboard routing but does not, on its own, explain the reported settings result.
- **Separate issue draft:** [RPN navigation bug report](proposal/UPSTREAM_BUG_RPN_DRAFT.md).

## 8. Accessibility, states and failure recovery

| State / condition | Required behavior | Verification |
| --- | --- | --- |
| 320–390px phone and larger display | No horizontal clipping, bottom tab or primary action obstruction | Layout at 320, 390 and ~800 CSS px; device insets |
| Keyboard shown in SSID editor | Add/Save reachable and focused input remains visible | Android IME, keyboard open/close, portrait/landscape |
| Text scale, long strings, RTL | Rows grow, headings wrap when necessary, Back mirrors; targets remain usable | 100%, 150%, 200% text; localization and TalkBack |
| Dark, light and black themes | Consistent semantic statuses; noncolor cues for decision/health; contrast and focus visibility | Themes, labels, accessible names and disabled states |
| Offline, stopped, paused, logging disabled | Accurate state and a safe path out, no fabricated activity | State matrix, Pause expiry and restore |
| No recent history / partial history | Honest empty/partial message; valid time-range display | Missing window, old cutoff and time-bucket edge cases |
| Invalid/expired RPN entitlement | Explicit offer/renewal or error, preserve caller and no obsolete checkout loop | Alpha, inactive, expired, valid, renewal |
| Expired/deleted event or rule | Explain unavailable detail; maintain the prior filter/window | Event deletion, restore, stale draft |
| Dismiss or interrupted edit | No accidental write; correct confirmation for dirty state | Back, outside, drag, tab switch, process death |
| Sensitive data and real permissions | Respect user data and access boundaries; fictional screenshots only | No real SSIDs/IDs in public docs or web simulation |

**Accessibility requirements** are proposed acceptance criteria, **not verified WCAG/TalkBack conformance**. Android-specific tests must cover keyboard and accessibility-service behavior, dynamic font scaling, reduced motion, contrast, touch targets and OS Back independent of Chromium.

## 9. Options and tradeoffs

| Option | Benefits | Costs / unknowns | Recommendation |
| --- | --- | --- | --- |
| Keep existing UI | No migration or behavioral risk | Reported navigation and action reachability problems persist if reproduced | Keep as fallback baseline, not the preferred fix |
| Improve logs/Stats only | Lowest Home complexity | Recent blocked app still needs a context switch | Possible incremental alternative |
| Home recent-activity list only | Fast route to recent items, simpler than list+graph | Limited trend visibility, more Home density | **Best first design experiment** |
| Home list + graph and consolidated status | Stronger investigation and trend affordances | More complexity, distinct-vs-event totals and partial-window interpretation | Test after the simpler workflow |
| Full navigation redesign in one PR | Consistency everywhere | High regression, lifecycle and maintainer review cost | **Not recommended**; prefer independently testable slices |

These are engineering/product **alternatives for discussion**, not results of customer research or maintainer decisions.

## 10. Evaluation plan — hypotheses, measures and acceptance

**No user study has been run; there are no measured speed or satisfaction gains.** Test the same *task and fictional event state* in the preserved recreation and proposed prototype when comparable. For Android bug fixes, test on an affected native build rather than inferring from the web.

| Task | Hypothesis | Measure to collect (no fabricated target) | Success conditions to review |
| --- | --- | --- | --- |
| Find a blocked request and explain it | Specific reason and scope are easier to reach | Task completion, taps, errors, explanation accuracy | User reaches **one** event, reason and source rule; Home returns with filter intact |
| Compare allowed and blocked traffic over 1 hour | Explicit line graph improves temporal comparison | Correct answers, confusion about totals, time taken | Accurate interpretation of bucket vs unique totals; partial history disclosed |
| Enter RPN, open location and return | Root/child distinction reduces navigation mistakes | Wrong destinations, Back steps, recovery failures | RPN tab never unexpectedly opens a settings child; prior tab state survives |
| Add SSID under real keyboard | Visible actions eliminate the reported task blocker | Completion, hidden taps, keyboard obstruction, save/reopen | Add/Save reachable in all supported orientations and font scales; saved SSID visible |
| Visit Configure and return | Persistent tabs and Back reduce lost state | Wrong turns, draft loss, Back behavior | Caller, query, selection, scroll and draft state preserved where intended |

**Method:** start from equivalent scenarios, identical viewport/theme and clear task instructions; vary presentation order; include at least one compact-device and enlarged-text check. Record participants/tasks if and when recruited, not invented counts. Treat all baselines and thresholds as **to be agreed** with maintainers. Automated web tests are regression gates, **not a substitute for observed comprehension**.

## 11. Implementation slices, dependencies and owner decisions

| Priority / candidate | Scope | Depends on | Deliverable and acceptance gate |
| --- | --- | --- | --- |
| **P0-A — Independent Android bug** | Reproduce and fix SSID Add/Save visibility | Affected build + IME/viewport evidence; native layout | Repro test first; keyboard, font and saved-state regression |
| **P0-B — Independent Android bug** | Reproduce and fix RPN root destination | Build/entitlement state and native nav graph | Root/child/Back tests per entitlement state |
| **P1 — First UX improvement** | Recent app blocks → individual decision reason and applicable rule | Event ID and native rule provenance; safe scope | One end-to-end task passes on device, retaining original logs/settings |
| **P2 — Navigation standardization** | Persistent roots, child Back, sheet dismissals, per-tab history | Android lifecycle, draft ownership, conflicting edits | Journey regression matrix, permissions, screen readers and Android Back |
| **P3 — Home presentation** | Compact status and app list, then optional time-series graph | Real data semantics and history retention | Matched task study and accessibility validation |
| **P4 — Visual polish** | Shared typography, spacing, semantic status colors | Device themes, localization and icon licensing | Responsive, theme and enlarged-text checks |

**Suggested maintainer decision:** choose **one** independently reviewable first slice, not the complete RFC as a single patch. Two original bug reports can be handled separately from design adoption. In an Android implementation, inspect the current native code and preserve channel-specific behavior; the archived fork snapshot is an investigation aid, not the current upstream source of truth.

**Open questions:** Should grouped app entries open requests or app settings first? What native event-to-rule mapping is available when logs are off or deleted? Do temporary exceptions need confirmation and how should expiry survive restart? Are persistent tabs desirable in every child or only specified categories? Which RPN account states/variants must use an offer page? What native metrics and accessibility requirements will maintainers accept?

## 12. Traceability and handoff

| Requirement / concern | Evidence | Design / flow | Proposed verification |
| --- | --- | --- | --- |
| Recent block discovery | V9 vs proposed Home screenshots | §§3.1, 5 Flow A | Task study and per-event reason path |
| Counts and time comparison | Current chart screenshot and [activity source](src/components/HomeActivity.tsx) | §§3.2, 6 | Count semantics, partial history, interpretation |
| RPN navigation | Owner report; [navigation source](src/App.tsx) | §5 Flow B, BUG-B | Native tab/entitlement matrix |
| SSID action visibility | Owner report; [SSID Compose snapshot](reference/android/app/src/main/java/com/celzero/bravedns/ui/compose/rpnconfig/RpnSsidContent.kt.txt) | §5 Flow C, BUG-A | Keyboard and saved-state reproduction |
| Sheets / Back / drafts | [v1.6 navigation inventory](Rethink_UI_v1.6_Navigation_Plan.md) | §5 Flow D, §6 | Scoped return and dirty-draft tests |
| Native security and accessibility | [Charter](CHARTER.md), [Android reference guide](reference/captures/README.md) | §§2, 8 | Device, channel, permissions and screen-reader checks |

**Project artifacts:** [Standalone HTML](rethink-standalone.html) · [GitHub Pages preview](https://wenli767.github.io/rethink-ui-prototype/) · [Regression suite](tests/fidelity.cjs) · [Current handoff](CHECKLIST.md) · [Design-feedback issue draft](UPSTREAM_ISSUE_DRAFT.md). The prior navigation plan contains historical phased status; **current React source and verified CI take precedence** when describing what is implemented.

**Provenance:** Owner-supplied original Android screenshots are separate from the V9 recreation and proposed screenshot comparison. No original app identifiers, real SSIDs or private network details are included in this RFC. [Apache-2.0 reference license](reference/LICENSE) and build-channel boundaries remain applicable. **No upstream issue, native PR or change to Rethink Android has been created by this document.**
