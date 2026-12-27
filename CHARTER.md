# Rethink UI charter

Use this interactive simulation to improve Rethink for two audiences. The [independent Android fork](https://github.com/wenli767/rethink-app) can adopt the complete design. The [original developers](https://github.com/celzero/rethink-app) can evaluate and adopt individual improvements.

## Design principles

- Preserve the owner-approved [v0.1.0 recreation](https://github.com/wenli767/rethink-ui-prototype/releases/tag/v0.1.0) and its [V9 evidence](https://github.com/wenli767/rethink-ui-prototype/tree/screenshots-v9/verification/captures). Iterate on main. Keep unchanged functions reachable and give each intentional departure a user-facing reason.
- Use existing Rethink type, icons, surfaces, status colors and Material conventions. Check compact layouts and all supported themes. Pair color with text, shape or state. Make swipes optional.
- Make it easy to trace a decision to the app, event, rule or setting. Keep permission boundaries, failure states, time ranges and temporary actions clear.
- Consult the [pinned Android source](reference/index.md) and [Android references](reference/captures/README.md) for behavior. Keep website, Play and F-Droid paths distinct. Preserve license notices. Document unsupported native behavior before porting it.
- Use fictional local data and assets. Simulate permissions, accounts, purchases and networking. Never request device access, use real user data, execute Kotlin, embed reference images or contact live services.

## Navigation direction

Keep the five primary destinations reachable across ordinary pages so users can change tasks without losing their place. Child pages get a visible Back arrow. Short choices open a sheet with a single dimmed backdrop, a visible Close button and optional gestures. Reserve dialogs for decisions and warnings. The [v1.6 plan](Rethink_UI_v1.6_Navigation_Plan.md) maps the exceptions and return paths.

## Delivery and acceptance

The only generated deliverable is [rethink-standalone.html](rethink-standalone.html). Source and tests are synced to main; the [UI fidelity and Pages workflow](.github/workflows/ui-fidelity.yml) runs the clean build and Chromium suite against the **freshly generated candidate**, not the previously committed HTML. Only after all checks pass does the workflow ensure that exact tested file is on main: it creates a separate GitHub Actions bot commit only when the committed file differs, avoiding a redundant commit, then publishes the same artifact as `index.html` on the public GitHub Pages preview. The separate generated-file commit is an intentional part of the delivery contract; do not amend or manually rebuild it. Build/test permissions are read-only, with write permissions isolated to synchronization and Pages jobs. The workflow serializes runs, cancels superseded runs, checks that build inputs have not advanced, and uses normal non-force pushes. Its `GITHUB_TOKEN` bot commit does not recursively trigger another push workflow. Pages is a preview, not a release or owner approval. Screenshot workflows are retired. Preserve the original evidence in its tags.

The owner approves design milestones. Compare equivalent tasks and report regressions, evidence limits and tradeoffs. A working mockup demonstrates interaction intent. The Android fork must independently verify native behavior. See the [redesign plan](UI_UX_REDESIGN_PLAN.md) and [current handoff](CHECKLIST.md).

Seek maintainer feedback once the interactive design is ready, before extensive native work. The owner authorized this repository's GitHub Pages prototype preview on 2026-12-27. Other public deployments, contact with the upstream project and pull requests require separate owner authorization.
