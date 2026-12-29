# Rethink UI charter

Use this interactive simulation to improve Rethink for two audiences. The [independent Android fork](https://github.com/wenli767/rethink-app) can adopt the complete design. The [original developers](https://github.com/celzero/rethink-app) can evaluate and adopt individual improvements.

## Design principles

- Preserve the owner-approved [v0.1.0 recreation](https://github.com/wenli767/rethink-ui-prototype/releases/tag/v0.1.0) and its [V9 evidence](https://github.com/wenli767/rethink-ui-prototype/tree/screenshots-v9/verification/captures). Iterate on main. Keep unchanged functions reachable and give each intentional departure a user-facing reason.
- Use existing Rethink type, icons, surfaces, status colors and Material conventions. Check compact layouts and all supported themes. Pair color with text, shape or state. Make swipes optional.
- Make it easy to trace a decision to the app, event, rule or setting. Keep permission boundaries, failure states, time ranges and temporary actions clear.
- Consult the [pinned Android source](reference/index.md) and [Android references](reference/captures/README.md) for behavior. Keep website, Play and F-Droid paths distinct. Preserve license notices. Document unsupported native behavior before porting it.
- Use fictional local data and assets. Simulate permissions, accounts, purchases and networking. Never request device access, use real user data, execute Kotlin, embed reference images or contact live services.


## Typography

Use Roboto Variable and shared roles from [src/index.css](src/index.css). Use 18/26 Medium for page titles, 14/20 Medium for section headings, 13/15 Regular for dense row names, and 12/16 for supporting text (Regular) or compact actions and navigation labels (Medium). Use 11/16 Regular for dense captions. Apply typography by role, with rem sizing so it scales with the user's text setting.

On the **currently published** Home, the RETHINK wordmark is approximately 24 px Regular at the 390 × 780 reference viewport, as defined by the approved layout contract below. Keep the Apps allowance fraction at the same 14 px size as its neighboring card headings. Activity app names and category counts are Regular. Keep each app's name and details centered as a block within its icon height at normal scale, and let the row expand when larger text or wrapping needs room. The main Start/Stop action uses 16/24 Medium.

Use a neutral rounded fill for selected Activity controls. Allowed and Blocked stay 14 px across states, changing from Regular to Medium on selection. The selected text and the category counts use the same blue and pink tokens as the RPN Active and Failing indicators. Keep the five original bottom-navigation glyphs.

## Owner-approved Home balance · 2026-12-28 · CI and reviewer verified · handset review pending

The owner approved the **final revised deterministic HTML layout study** (including the adjusted Universal rules card), *not* the earlier AI-generated render. It is now implemented in the tested standalone and published GitHub Pages preview; final handset visual acceptance remains pending. Reference state: 390 × 780 CSS px, English, dark theme, RPN active, blocked app list. Retain the five original bottom-nav glyphs, app row typography, palette, functionality and graph/list toggle. The subsequent owner decisions below supersede the earlier navigation behavior and spacing targets where they conflict.

**Visual design contract (reference measurements, not unconditional fixed heights):**

| Part | Approved study target at 390 × 780 | Change relative to the earlier published Home |
| --- | --- | --- |
| Single-line title/status/uptime | Header 54 px; RETHINK **24 px** Regular; protection text **14 px** Medium/Semibold; uptime **12 px** muted | Enlarge only the three header texts while keeping them within one row when space permits |
| DNS + Apps row | **86 px** | Shorter cards; preserve DNS provider/status and the 6/10 Apps breakdown, no new columns or labels |
| Universal rules + proxy row | **102 px** | Shorter cards with the same heading size and four proxy health indicators |
| Universal rules internal alignment | Heading to metric row: **11 px** nominal gap; **3 px** metric-row top inset; subtle vertical separators between Firewall, IP and Domain counts | Move counts closer to heading; no large blank gap; preserve equal spacing of three metrics |
| Activity panel | **354 px** overall study height; scrollable app list with about **five visible 51 px rows**, filters and category/time controls remaining fixed | Reduce visible density; scrolling must expose every event, with no lost functionality |
| Pause / Stop / expand action row | **70 px** row; **46 px** circular targets and **45 px** high Stop pill | Slightly larger than the previous study without enlarging the bottom navigation |
| Layout gaps | **17 px** study spacing between main blocks | Maintain balance without expanding the Activity panel or forcing larger type elsewhere |

The height, gap and font numbers are **reference measurements from the approved static HTML mockup**, not hard-coded constraints for every device. On narrow screens, larger fonts, translated text, or safe-area insets, allow content to wrap/expand/scroll rather than clip or shrink below usable targets. Keep the existing shared typography hierarchy elsewhere in the app, the original Home app icons, color/state semantics and accessibility. The visible activity panel should scroll *internally* while its filters remain usable.

**Implementation/acceptance:** Source styles and focused Chromium checks now implement the approved reference. [GitHub Actions #52401580837](https://github.com/wenli767/rethink-ui-prototype/actions/runs/52401580837) passed the full clean build, Chromium suite, standalone synchronization and Pages publication. Main and Pages share tested blob `c9a961018b0a9fe971ac0f67dd9d0480cac5f0c5`. An independent live browser check returned the expected 54/86/102/354/70 px section heights. **Owner handset visual approval remains pending.** The RFC screenshot is still from the older verified layout; replace it only after a new approved capture is prepared. These web changes do not establish native Android fixes or measured UX benefits.

## Home viewport refinement · 2026-12-28 · Approved direction, pending implementation

Tighten vertical spacing so the full activity graph fits within the normal handset viewport. In list mode, scroll only the activity results within the remaining space, keeping the upper cards, activity controls and bottom actions visible. Preserve readable type, touch targets and access to every event; allow an accessible scrolling fallback when large text or unusually small viewports make the normal layout infeasible. Earlier study heights and gaps are historical reference targets, not constraints on this refinement.

## Navigation direction

Keep the five primary destinations reachable across ordinary pages. Every bottom-navigation tap opens the selected destination's root screen, including when reselecting the active tab. Do not restore a previously visited child screen on tab selection. Preserve committed settings and protect unsaved edits with the existing confirmation safeguards. This owner decision (2026-12-28) supersedes the earlier per-tab resume behavior because tab destinations should be predictable. Child pages get a visible Back arrow. Short choices open a sheet with a single dimmed backdrop, a visible Close button and optional gestures. Reserve dialogs for decisions and warnings. The [v1.6 plan](Rethink_UI_v1.6_Navigation_Plan.md) maps the exceptions and return paths.

## Delivery and acceptance

The only generated deliverable is [rethink-standalone.html](rethink-standalone.html). Source and tests are synced to main; the [UI fidelity and Pages workflow](.github/workflows/ui-fidelity.yml) runs the clean build and Chromium suite against the **freshly generated candidate**, not the previously committed HTML. Only after all checks pass does the workflow ensure that exact tested file is on main: it creates a separate GitHub Actions bot commit only when the committed file differs, avoiding a redundant commit, then publishes the same artifact as `index.html` on the public GitHub Pages preview. The separate generated-file commit is an intentional part of the delivery contract; do not amend or manually rebuild it. Build/test permissions are read-only, with write permissions isolated to synchronization and Pages jobs. The workflow serializes runs, cancels superseded runs, checks that build inputs have not advanced, and uses normal non-force pushes. Its `GITHUB_TOKEN` bot commit does not recursively trigger another push workflow. Pages is a preview, not a release or owner approval. Screenshot workflows are retired. Preserve the original evidence in its tags.

The owner approves design milestones. Compare equivalent tasks and report regressions, evidence limits and tradeoffs. A working mockup demonstrates interaction intent. The Android fork must independently verify native behavior. See the [redesign plan](UI_UX_REDESIGN_PLAN.md) and [current handoff](CHECKLIST.md).

Seek maintainer feedback once the interactive design is ready, before extensive native work. The owner authorized this repository's GitHub Pages prototype preview on 2026-12-27. Other public deployments, contact with the upstream project and pull requests require separate owner authorization.
