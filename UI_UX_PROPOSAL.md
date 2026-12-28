# RFC: Rethink Android — UI/UX and navigation proposal

**Status:** For maintainer feedback; no upstream approval, native implementation commitment or formal release. **Date:** 2026-12-28.  
**Decision requested:** Which narrowly scoped changes should be pursued first, and what Android/channel constraints must they respect?  
**[Interactive proposed prototype](https://wenli767.github.io/rethink-ui-prototype/)** · **[Tested standalone HTML](rethink-standalone.html)** · **[Faithful recreation baseline](https://github.com/wenli767/rethink-ui-prototype/releases/tag/v0.1.0)** · **[Detailed navigation inventory](Rethink_UI_v1.6_Navigation_Plan.md)** · **[Current CI review](CHECKLIST.md)**

> **Evidence key:** **Observed** = owner's report about the installed original Android app, unverified here; **Recreated** = archived V9 faithful web baseline; **Implemented in prototype** = behavior checked in source/Chromium, not native Android; **Proposed for Android** = desired behavior requiring maintainer agreement and implementation; **Unverified** = no controlled user study or Android reproduction. No usability statistics, user interviews or product requirements are invented.

## 1. Executive summary

Rethink provides DNS, firewall, network visibility and advanced routing. This RFC proposes improving **discoverability of recent activity, navigation predictability and access to essential actions** without removing existing power-user capabilities or rebranding the app.

The strongest candidate changes are:

1. **Blocked-traffic investigation:** show recent activity on Home and lead from an individual decision to its cause, owning app and applicable rule. The prototype links a request to its recorded reason and offers settings when the source is known.
2. **Reliable navigation:** keep five primary tabs available on ordinary pages, give children a visible Back path, use sheets for short choices and preserve tab-local context.
3. **Action reachability:** make Wi-Fi SSID **Add / Save** actions accessible even with the keyboard open, and make the RPN tab's destination intelligible and repeatable. These two are **owner-reported original Android problems**, not independently diagnosed causes.
4. **Coherent status and activity presentation:** compact, neutral-first Home cards, labeled proxy health, switchable activity list/graph, consistent Roboto roles and accessible states.

**Non-goals:** replace the complete Android UI, remove the existing logs/Stats/advanced configuration, change firewall or subscription semantics, bypass permissions, introduce real networking in the website, or claim measured usability gains. A proposal screenshot is not an Android bug fix.

## 2. Context, users, evidence and constraints

**Users and tasks, not invented personas:** a user verifying protection, a user diagnosing an unexpected block, a user configuring RPN per-location Wi-Fi conditions, and an experienced user moving among detailed settings. These are **task categories**, not findings from user interviews.

**Available evidence:** owner-reported UX failures; [original Android captures](reference/captures/README.md) of uncertain build/channel; [archived V9 recreation screenshots](https://github.com/wenli767/rethink-ui-prototype/tree/screenshots-v9/verification/captures); current React/TypeScript source and simulated interaction tests; and the [published GitHub Pages preview](https://wenli767.github.io/rethink-ui-prototype/). Use the [current verification record](CHECKLIST.md) for the tested revision. The public preview follows main.

**Constraints:** preserve Android-native behavior and the five known root destinations, original icons/status vocabulary and advanced paths. Respect entitlement, alpha/build variant, Play/F-Droid differences, permissions, data privacy, partial history, restoration, large font sizes and Android Back. The simulation uses fictional data and cannot validate production VPN/DNS/firewall, OS keyboard or actual subscription handling.

## 3. Visual design — historical comparisons

**Current design.** Use the [interactive Home](https://wenli767.github.io/rethink-ui-prototype/) for the [approved layout](CHARTER.md) and request investigation. For a matched starting state, press Alt+D and choose capturedHome at 390 × 780 in dark mode. Handset acceptance remains pending.

**Historical comparison.** The images below predate the balanced Home layout and request investigation. They illustrate the direction of the redesign. They cannot establish current measurements or behavior.

**What is compared:** the *web recreation of the original interface* (archived V9, before) and *our redesigned web proposal* (after). **Neither column is an Android device screenshot.** Both were captured at a 390 × 780 CSS-pixel browser viewport; the first Home pair uses an RPN-active `capturedHome` scenario. Graph fixtures differ; do not compare numeric totals as a controlled usability result.

**Pinning:** V9 captures are linked to their preserved source commits; the proposed captures are linked to the commits containing the PNGs. All source image files are also in [proposal/captures](proposal/captures/). These are static evidence of the 2026-12-28 proposal, even if the live preview changes later.

### 3.1 Home — status cards and recent blocked apps

| Before: faithful V9 recreation | Earlier prototype: compact Home |
| --- | --- |
| ![V9 recreation with large status and activity dot grid](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/1899659b0abc837eb0c835b6fe16cdf752ce99f8/verification/captures/home-blocked.png) | ![Earlier prototype Home with grouped recent blocked apps](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/9be2bb026c96a727a593c767345a33058729aa56/proposal/captures/proposed-home-matched-recreation.png) |

**Annotations / justifications:**

1. **Header:** from stacked brand/status to a single-line wordmark, protection and uptime. *Hypothesis:* make current protection state easier to scan. *Risk:* narrow screens and long localization may require wrapping.
2. **Cards:** compact DNS, apps, rules and proxy-health grouping replaces more vertically separated summaries. Active proxy labels and labeled Active/Idle/Failing/Stopped counts retain a way to inspect deeper configuration. *Risk:* a compact dashboard must not hide faults or become the only diagnostics surface.
3. **Activity panel:** direct Allowed/Blocked, category and time controls replace the old Home dot-grid emphasis. *Hypothesis:* fewer screen transitions to find a recent block. *Risk:* added density and action ambiguity.
4. **Rows.** A group opens its requests. An individual request opens its decision. [Flow A](#flow-a-investigate-a-blocked-decision) defines scope, actions and return behavior.

For another fictitious traffic set, see [the populated running-state Home](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/5e0154e989f7fb79254e8e2ce704577001738f9f/proposal/captures/proposed-home-activity-list.png).

### 3.2 Home — dot grid versus list/line graph

| Before: faithful V9 chart | Earlier prototype: 1-hour graph |
| --- | --- |
| ![V9 Home Blocked dot-grid activity](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/1899659b0abc837eb0c835b6fe16cdf752ce99f8/verification/captures/home-blocked.png) | ![Proposed 1-hour Allowed and Blocked time-series graph](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/5e0154e989f7fb79254e8e2ce704577001738f9f/proposal/captures/proposed-home-activity-graph.png) |

**Annotations / justifications:** (1) list/graph is an explicit switch rather than another root screen; (2) selected category and 10m/1h/24h/1w time window are directly visible; (3) solid blue Allowed and dashed pink Blocked distinguish series beyond color; (4) totals are **distinct apps/domains** but **connection/DNS event counts** for those categories, and their totals may overlap. **Known caveat:** plotted bucket counts need not add up to distinct-window totals; partial history must be disclosed. The claim that this makes trends easier to interpret is a **testable hypothesis**, not a measured improvement.

### 3.3 What was deliberately retained

The original-style [RPN dashboard (before)](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/2b9eb2e85f3d3ae5eda28e579a32620c5654da73/verification/captures/rpn-tab.png) and [earlier RPN root (after)](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/9be2bb026c96a727a593c767345a33058729aa56/proposal/captures/proposed-rpn-root.png) are intentionally similar. So are [Configure before](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/17d09bf60b4609c49a42d8c8de11886c78eeb8cc/verification/captures/configure.png) and [Configure after](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/9be2bb026c96a727a593c767345a33058729aa56/proposal/captures/proposed-configure-root.png). **We do not present these as visual before/after improvements.** They document preserved content and existing feature breadth. The proposed changes are to *navigation between* these pages, illustrated by the flows below; static root screenshots cannot establish return-path or keyboard fixes.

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
  Recent --> AppDetails["App or domain → Matching requests"]
  AppDetails --> EventDetails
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

The [V9 baseline](https://github.com/wenli767/rethink-ui-prototype/blob/screenshots-v9/verification/captures/blocked-apps.png) emphasized charts and Recently Blocked. The [prototype](src/components/HomeActivity.tsx) starts with blocked apps over one hour. Try **1w → Maps → a request → Review current settings** in the running scenario.

```mermaid
flowchart TD
  H["Home activity"] --> G["App or domain"]
  G --> Q["Matching requests"]
  G --> P["App settings when grouped by app"]
  Q --> E["Event and decision reason"]
  H -->|Network or DNS| E
  E -->|Known source| R["Inspect current rule settings"]
  E -->|Unavailable| M["Explain missing link"]
  E --> T["Confirm temporary app-wide action"]
  T --> U["Show expiry and undo"]
```

**Acceptance for both decisions, all four categories and all four windows**

- Count events aged from zero up to, excluding, the selected limit. Apps and domains count distinct identities. Opening a group must show exactly the events behind its count, including both DNS and connections. Network and DNS count individual events of the selected type.
- Tapping a selected list category retains its decision and range. The graph compares both decisions in that range. A distinct identity can appear in multiple buckets. The separate **All activity · 24h charts** and **Recently Blocked · 15 min** links intentionally change scope.
- Show the recorded reason separately from current settings. A deleted or unlinked rule must never be inferred from today's configuration. Native implementation needs stable request IDs and historical rule attribution.
- Confirm temporary changes for all future simulated lookups by the named app across domains. Show expiry and allow immediate reversal. Keep persistent domain actions separate. Native precedence and restart behavior require maintainer review.
- Back restores the caller, selected decision, range, category, view and scroll position. Compare counts using unchanged event history.

### Flow B: RPN tab and location navigation

**First entry** checks availability and entitlement. **Returning from another tab** resumes the last deliberate RPN page when still valid. **Tapping the active RPN tab again** returns to its root after any draft guard. Back goes to the actual caller. These rules distinguish an intentional resume from [the reported Android issue](#bug-b-rpn-primary-tab-opens-settings-instead-of-dashboard).

```mermaid
flowchart TD
  T["Tap RPN"] --> G{"Available?"}
  G -->|No| U["Stay on prior tab and explain"]
  G -->|Yes| Ent{"Entitled or expired?"}
  Ent -->|No| O["Offer or recovery"]
  Ent -->|Yes| S{"Returning to a valid saved page?"}
  S -->|Yes| L["Resume location or settings"]
  S -->|No| D["Dashboard"]
  L -->|Reselect RPN and resolve draft| D
```

Verify that recovery removes obsolete purchase screens and never duplicates dashboards. See [prototype navigation](src/store/useAppState.tsx).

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

## 6. Native dependencies

Use the task contracts above for acceptance. Android needs historical decision data, resolver and tunnel health, account and build eligibility, location-specific SSID state, and lifecycle-safe navigation. Preserve draft ownership across tab changes and revalidate on save. Test interruption and stale references using §8.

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
- **Expected:** explicit dashboard for eligible users; clear offer or availability gate otherwise; resume only a previously visited child, with a reliable Back path and tab reselect to root.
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
| Enter RPN, open location and return | Root/child distinction reduces navigation mistakes | Wrong destinations, Back steps, recovery failures | First entry reaches the gate or dashboard, return resumes the saved page, reselect reaches root |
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

**Open questions:** What native event-to-rule mapping is available when logs are off or deleted? How should confirmed temporary exceptions survive restart? Are persistent tabs desirable in every child or only specified categories? Which RPN account states/variants must use an offer page? What native metrics and accessibility requirements will maintainers accept?

## 12. Handoff

**Project artifacts:** [Standalone HTML](rethink-standalone.html) · [GitHub Pages preview](https://wenli767.github.io/rethink-ui-prototype/) · [Regression suite](tests/fidelity.cjs) · [Current handoff](CHECKLIST.md) · [Design-feedback issue draft](UPSTREAM_ISSUE_DRAFT.md). The prior navigation plan contains historical phased status; **current React source and verified CI take precedence** when describing what is implemented.

**Provenance:** Owner-supplied original Android screenshots are separate from the V9 recreation and proposed screenshot comparison. No original app identifiers, real SSIDs or private network details are included in this RFC. [Apache-2.0 reference license](reference/LICENSE) and build-channel boundaries remain applicable. **No upstream issue, native PR or change to Rethink Android has been created by this document.**
