# Interaction reference for the wider Rethink prototype

[UI/UX redesign proposal](../UI_UX_PROPOSAL.md) · [Android implementation notes](NATIVE_COMPATIBILITY.md) · [Request walkthrough](#flow-a-investigate-a-blocked-decision) · [Navigation](#information-architecture--application-flow-tree)

This appendix describes the web prototype and the proposed behavior to evaluate on Android. The Firewall Assist example illustrates one possible change. Home presentation, graphs, temporary actions, persistent navigation and the two unverified Android reports are separate decisions. Examples use fictional data. Browser checks establish simulated behavior only.

## Visual design — historical comparisons

**Web demonstration.** Use the [interactive Home](https://wenli767.github.io/rethink-ui-prototype/) for the [approved layout](../CHARTER.md) and request investigation. For a matched starting state, press Alt+D and choose capturedHome at 390 × 780 in dark mode. Physical handset testing remains open.

**Historical comparison.** The images below predate the balanced Home layout and request investigation. They illustrate the direction of the redesign. They cannot establish current measurements or behavior.

**What is compared:** the *web recreation of the original interface* (archived V9, before) and *our redesigned web proposal* (after). **Neither column is an Android device screenshot.** Both were captured at a 390 × 780 CSS-pixel browser viewport; the first Home pair uses an RPN-active `capturedHome` scenario. Graph fixtures differ; do not compare numeric totals as a controlled usability result.

**Pinning:** V9 captures are linked to their preserved source commits; the proposed captures are linked to the commits containing the PNGs. The proposed design images are also in [proposal/captures](captures/). These are static evidence of the 2026-12-28 proposal, even if the live preview changes later.

### Home — status cards and recent blocked apps

| Before: faithful V9 recreation | Earlier prototype: compact Home |
| --- | --- |
| ![V9 recreation with large status and activity dot grid](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/1899659b0abc837eb0c835b6fe16cdf752ce99f8/verification/captures/home-blocked.png) | ![Earlier prototype Home with grouped recent blocked apps](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/9be2bb026c96a727a593c767345a33058729aa56/proposal/captures/proposed-home-matched-recreation.png) |

**Annotations / justifications:**

1. **Header:** from stacked brand/status to a single-line wordmark, protection and uptime. *Hypothesis:* make current protection state easier to scan. *Risk:* narrow screens and long localization may require wrapping.
2. **Cards:** compact DNS, apps, rules and proxy-health grouping replaces more vertically separated summaries. Active proxy labels and labeled Active/Idle/Failing/Stopped counts retain a way to inspect deeper configuration. *Risk:* a compact dashboard must not hide faults or become the only diagnostics surface.
3. **Activity panel:** direct Allowed/Blocked, category and time controls replace the old Home dot-grid emphasis. *Hypothesis:* fewer screen transitions to find a recent block. *Risk:* added density and action ambiguity.
4. **Rows.** A group opens its requests. An individual request opens its decision. [Flow A](#flow-a-investigate-a-blocked-decision) defines scope, actions and return behavior.

For another fictitious traffic set, see [the populated running-state Home](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/5e0154e989f7fb79254e8e2ce704577001738f9f/proposal/captures/proposed-home-activity-list.png).

### Home — dot grid versus list/line graph

| Before: faithful V9 chart | Earlier prototype: 1-hour graph |
| --- | --- |
| ![V9 Home Blocked dot-grid activity](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/1899659b0abc837eb0c835b6fe16cdf752ce99f8/verification/captures/home-blocked.png) | ![Proposed 1-hour Allowed and Blocked time-series graph](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/5e0154e989f7fb79254e8e2ce704577001738f9f/proposal/captures/proposed-home-activity-graph.png) |

**Annotations / justifications:** (1) list/graph is an explicit switch rather than another root screen; (2) selected category and 10m/1h/24h/1w time window are directly visible; (3) solid blue Allowed and dashed pink Blocked distinguish series beyond color; (4) totals are **distinct apps/domains** but **connection/DNS event counts** for those categories, and their totals may overlap. **Known caveat:** plotted bucket counts need not add up to distinct-window totals; partial history must be disclosed. The claim that this makes trends easier to interpret is a **testable hypothesis**, not a measured improvement.

### What was deliberately retained

The original-style [RPN dashboard (before)](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/2b9eb2e85f3d3ae5eda28e579a32620c5654da73/verification/captures/rpn-tab.png) and [earlier RPN root (after)](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/9be2bb026c96a727a593c767345a33058729aa56/proposal/captures/proposed-rpn-root.png) are intentionally similar. So are [Configure before](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/17d09bf60b4609c49a42d8c8de11886c78eeb8cc/verification/captures/configure.png) and [Configure after](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/9be2bb026c96a727a593c767345a33058729aa56/proposal/captures/proposed-configure-root.png). **We do not present these as visual before/after improvements.** They document preserved content and existing feature breadth. The proposed changes are to *navigation between* these pages, illustrated by the flows below; static root screenshots cannot establish return-path or keyboard fixes.

## Information architecture — application flow tree

This is the **proposed primary navigation and representative task tree**, not an exhaustive inventory of 45+ routes. Refer to the [full screen/overlay matrix](../Rethink_UI_v1.6_Navigation_Plan.md#page-inventory) for exceptional pages and variants. Root destinations persist across ordinary pages; child pages have a visible Back control; a bottom sheet is a temporary layer, not a root destination.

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

**Routing invariants:** Every bottom-tab tap opens that tab's root, including an active-tab reselect. Dirty child drafts are guarded before leaving or clearing any tab history, and cancel keeps the current view intact. Committed settings and Home activity filters remain. Back dismisses the top sheet/dialog first, checks unsaved changes, and then returns one child step to the actual caller. A protected RPN offer can be an eligibility gate; it must not silently open an unrelated settings page. Onboarding and consequential dialogs are deliberate exceptions to persistent tabs.

## Screen roles

The [earlier prototype inventory](../Rethink_UI_v1.6_Navigation_Plan.md#page-inventory) mixed long tasks and quick choices in overlays. In the web redesign, these 12 workflows have full pages. Their common needs are a persistent title, visible Back and room for content to scroll independently.

| Workflows | Why use a page? |
| --- | --- |
| Recently Blocked, activity details, interval details, connection details | Investigate a count, follow a record and return to the same filters and position. |
| Rule import, backup and restore | Review validation and scope before applying changes. Keep cancellation available. |
| Orbot setup, Orbot app selection | Move between setup and a long app list without losing selections. |
| RPN server settings, purchase recovery, statistics, Wi-Fi networks | Support nested choices, form input, long reports or an editable list. Preserve account and permission checks. |

A short choice such as protection mode stays in a dismissible sheet. A decision such as temporarily allowing an app uses a dialog that names the scope and duration. Warn before discarding edits, including tab switches. Reject stale drafts when backing within a task. Full pages use more navigation steps, so compare completion and recovery against the corresponding sheet before adopting each conversion on Android.

## Visual and touch reference

| Web example | Treatment | Review check |
| --- | --- | --- |
| **Page title** / **section** | Roboto Medium, 18/26 and 14/20 | Headings identify the current page and separate groups. |
| Maps / Network · 1m ago | Regular, 13/15 and 11/16 | Metadata stays secondary. Both lines can wrap. |
| Allowed / Blocked | Neutral selected surface, blue or pink label, selected state exposed to assistive technology | Verify contrast, selected state and focus in light, dark and black themes. |
| 10m · 1h · 24h · 1w | Underline the active range. Keep a 48 × 48 CSS px touch area around compact filter labels. | Check adjacent targets and keyboard navigation at narrow widths. |

Type sizes are reference font size / line height in CSS pixels at normal scale. Review [shared styles](../src/index.css) and [Home spacing](../src/screens/home.css) before adapting to native text units. The Home wordmark has its own role. Retain the original five navigation glyphs. Compare enlarged type, long labels and RTL layouts before translating any measurements to Android.

## Task flows — as-is, implemented, and intended

### Flow A: Investigate a blocked decision

The [V9 baseline](https://github.com/wenli767/rethink-ui-prototype/blob/screenshots-v9/verification/captures/blocked-apps.png) emphasized charts and Recently Blocked. The [prototype](../src/components/HomeActivity.tsx) starts with blocked apps over one hour. Try **1w → Maps → first request → Review current settings** in the running scenario.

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
- Show the recorded reason separately from current settings. In the running fixture, open the first Maps request, enable mobile data in its settings and go Back. The event must still say “mobile policy” and “blocked”. The removed link must explain its absence and offer no stale settings button. A deleted or unlinked rule must never be inferred from today's configuration. Native implementation needs stable request IDs and historical rule attribution.
- Confirm temporary changes for all future simulated lookups by the named app across domains. Show expiry and allow immediate reversal. Keep persistent domain actions separate. Native precedence and restart behavior require maintainer review.
- Back restores the caller, selected decision, range, category, view and scroll position. Compare counts using unchanged event history.

### Flow B: RPN tab and location navigation

**Every RPN tab selection** checks availability and entitlement and opens its root (dashboard for eligible users, offer or restriction otherwise), including after switching away from an RPN child. Draft changes require confirmation before the root selection completes; cancel preserves the current page. Back within an RPN child returns to its actual caller. These rules distinguish an intentional resume from [the reported Android issue](#bug-b-rpn-primary-tab-opens-settings-instead-of-dashboard).

```mermaid
flowchart TD
  T["Tap RPN"] --> G{"Available?"}
  G -->|No| U["Stay on prior tab and explain"]
  G -->|Yes| Ent{"Entitled or expired?"}
  Ent -->|No| O["Offer or recovery"]
  Ent -->|Yes| B{"Unsaved child changes?"}
  B -->|No| D["Dashboard root"]
  B -->|Yes| C{"Confirm discard?"}
  C -->|Yes| D
  C -->|Cancel| K["Keep current child and draft"]
```

Verify that recovery removes obsolete purchase screens and never duplicates dashboards. See [prototype navigation](../src/store/useAppState.tsx).

### Flow C: Add a Wi-Fi SSID identifier

**Reported on Android.** Required Add/Save controls were hidden, making SSID addition impossible. There is no captured failure screenshot or installed-build metadata. The pinned Android snapshot **defines** Add/Cancel/Save controls, but does not prove they were visible on the reported device. The current web prototype has a separate tested SSID draft/add/save interaction ([Chromium test](../tests/fidelity.cjs)); an on-device keyboard/IME layout test has **not** been run.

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

**Prototype v1.5 audit.** some children hid Back and some sheets obscured their own dismissal area. **Implemented web direction:** persistent bottom tabs, child Back, one active modal layer and on-screen Close; draft guards and per-tab route stacks. **Android acceptance:** visible, reachable controls; Back closes a sheet before its parent; entering from Home versus Configure preserves the correct caller; switching tabs and returning restores search, filter and scroll. The screenshots of unchanged Configure roots are **not** proof of this flow.

## Native dependencies

See [Android implementation notes](NATIVE_COMPATIBILITY.md) for navigation, RPN, editors, Home and activity data. Use the task contracts above to evaluate the wider prototype. Android needs historical decision data, resolver and tunnel health, account and build eligibility, location-specific SSID state, and lifecycle-safe navigation. Preserve draft ownership across tab changes and revalidate on save. Test interruption and stale references using the [state matrix](#accessibility-states-and-failure-recovery).

**Do not silently repurpose underlying semantics:** universal vs per-app rules, DNS vs network logs, active vs idle proxies, Android subscription purchase actions and temporary vs persistent changes remain distinct. Exact native API/Compose components are **implementation decisions pending maintainer input**. Relevant existing Kotlin reference points are [RPN SSID Compose content](../reference/android/app/src/main/java/com/celzero/bravedns/ui/compose/rpnconfig/RpnSsidContent.kt.txt), [SSID state](../reference/android/app/src/main/java/com/celzero/bravedns/ui/compose/rpnconfig/RpnSsidState.kt.txt) and [Home bottom-nav routing](../reference/android/app/src/main/java/com/celzero/bravedns/ui/HomeScreenActivity.kt.txt). These are pinned fork snapshots, **not proof** of the behavior of the reporter’s installed build.

## Reported Android issues to reproduce

These **user-reported** issues should not be confused with shortcomings discovered in our web recreation. Version/channel/device, exact preconditions and original failure screenshots are **not available**. Their causes remain unverified, and the current web prototype does not establish that the native bugs are fixed.

### BUG-A: SSID Add/Save controls hidden — task blocked

- **Entry:** RPN location → Wi-Fi-only condition → SSID editor.
- **Reproduce:** On an affected original Android build, open editor, focus SSID input, choose match type, attempt Add and Save with keyboard open; then close keyboard, scroll and retry. Check compact layout, rotation and enlarged font.
- **Reported result:** required controls were hidden; no SSID could be added.
- **Expected:** input and Add/Save/Cancel remain discoverable and reachable; a valid entry appears in the draft; Save persists it; reopen confirms it.
- **Risk and test:** high for this workflow. Record build, channel, Android version, dimensions, keyboard/IME and a redacted screenshot or screen recording. Test empty/duplicate, canceled and successfully saved cases.
- **Do not assume root cause:** the inspected [Compose actions](../reference/android/app/src/main/java/com/celzero/bravedns/ui/compose/rpnconfig/RpnSsidContent.kt.txt) exist; their on-device visibility was not reproduced.
- **Separate issue draft:** [SSID bug report](UPSTREAM_BUG_SSID_DRAFT.md).

### BUG-B: RPN primary tab opens settings instead of dashboard

- **Entry:** bottom-navigation RPN.
- **Reproduce:** From Home, Stats and Configure tap RPN; repeat after opening a location/settings child, switching away and returning. Record alpha build/entitlement/current selection.
- **Reported result:** RPN bottom tab repeatedly led to a settings page, not the main RPN/location screen.
- **Expected:** explicit dashboard on every RPN tab tap for eligible users; clear offer or availability gate otherwise; child Back retains its caller and unsaved edits cannot be discarded without confirmation.
- **Risk and test:** disrupts a primary navigation task. Record installed build/channel, account state, root/child route IDs and sanitized video. Verify app start, resumed state and repeated tab selection.
- **Do not assume root cause:** [pinned Android navigation](../reference/android/app/src/main/java/com/celzero/bravedns/ui/HomeScreenActivity.kt.txt) includes entitlement-dependent dashboard routing but does not, on its own, explain the reported settings result.
- **Separate issue draft:** [RPN navigation bug report](UPSTREAM_BUG_RPN_DRAFT.md).

## Accessibility, states and failure recovery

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

## Options and tradeoffs

| Option | Benefits | Costs / unknowns | Recommendation |
| --- | --- | --- | --- |
| Keep existing UI | No migration or behavioral risk | Reported navigation and action reachability problems persist if reproduced | Keep as fallback baseline, not the preferred fix |
| Improve logs/Stats only | Lowest Home complexity | Recent blocked app still needs a context switch | Possible incremental alternative |
| Home recent-activity list only | Fast route to recent items, simpler than list+graph | Limited trend visibility, more Home density | Independent Home experiment |
| Home list + graph and consolidated status | Stronger investigation and trend affordances | More complexity, distinct-vs-event totals and partial-window interpretation | Test after the simpler workflow |
| Full navigation redesign in one PR | Consistency everywhere | High regression, lifecycle and maintainer review cost | **Not recommended**; prefer independently testable slices |

These are engineering/product **alternatives for discussion**, not results of customer research or maintainer decisions.

## Evaluation plan — hypotheses, measures and acceptance

**No user study has been run; there are no measured speed or satisfaction gains.** Test the same *task and fictional event state* in the preserved recreation and proposed prototype when comparable. For Android bug fixes, test on an affected native build rather than inferring from the web.

| Task | Hypothesis | Measure to collect (no fabricated target) | Success conditions to review |
| --- | --- | --- | --- |
| Check service health | Route failure remains visible when protection is on | Misidentified services and missed warnings | In the failingTunnel scenario, identify both the protected state and the failing WireGuard route. |
| Find a blocked request and explain it | Specific reason and scope are easier to reach | Task completion, taps, errors, explanation accuracy | Identify one event and the available reason, recognize a missing link and return with the original filters. |
| Compare allowed and blocked traffic over 1 hour | Explicit line graph improves temporal comparison | Correct answers, confusion about totals, time taken | Accurate interpretation of bucket vs unique totals; partial history disclosed |
| Enter RPN, open location and return | Root/child distinction reduces navigation mistakes | Wrong destinations, Back steps, recovery failures | Every RPN tab tap reaches the gate or dashboard root; child Back remains contextual |
| Add SSID under real keyboard | Visible actions eliminate the reported task blocker | Completion, hidden taps, keyboard obstruction, save/reopen | Add/Save reachable in all supported orientations and font scales; saved SSID visible |
| Visit Configure and return | Predictable root tabs and contextual Back reduce lost state | Wrong turns, draft loss, Back behavior | Configure tab opens root; child Back preserves relevant filters and scroll, dirty edits require confirmation |

**Who and what to compare.** Include people checking protection occasionally, people diagnosing a specific block, and experienced users managing routing and app rules. These are task groups to recruit, not research findings. Ask each person to predict the next screen before tapping RPN. The current prototype always opens the tab root; ask whether participants would have expected a resume instead, whether they could recover unaided, and whether either choice risked losing unsaved work.

**Method.** Start from equivalent scenarios, identical viewport/theme and clear task instructions; vary presentation order; include at least one compact-device and enlarged-text check. Record participants/tasks if and when recruited, not invented counts. Treat all baselines and thresholds as **to be agreed** with maintainers. Automated web tests are regression gates, **not a substitute for observed comprehension**.


**Repeatable web checks.** From Home hold uptime for one second or press Alt+D. Select **running**, choose **10m**, switch graph and list, then open **Configure → DNS**. Return Home and verify 10m. Tap Configure once: its root, not DNS, must open. Enter DNS again to test child Back. In **capturedHome**, open RPN and Mexico. Try a duplicate Wi-Fi name, cancel an edit, then save and reopen a valid entry. Use the [main walkthrough](../UI_UX_PROPOSAL.md#try-the-prototype) for the complete starting instructions.

## Independent follow-up options

- Test a compact Home list against the original activity overview. Compare the graph separately with matched history.
- Evaluate tab history and sheet dismissal with Android Back, rotation and interrupted drafts.
- Review typography and touch targets across themes, scripts and text sizes before adopting visual changes.
- Reproduce each RPN report separately on the affected channel before proposing a fix.

[Regression suite](../tests/fidelity.cjs) · [Reference license](../reference/LICENSE)
