# Rethink UI charter

Build a functional React simulation of the Android Rethink interface. The owner accepted the Android recreation as baseline `v0.1.0` so later design changes have a stable comparison point. Preserve the release tag and `screenshots-v9` as references while iterating on the design.

## What to preserve

- Match the major screens and materially different states in the [owner's Android captures](reference/captures/README.md). Prioritize composition, hierarchy, order, density, readable text, icons and navigation. Minor rendering differences are acceptable. Avoid pixel-by-pixel polishing.
- Use the [pinned Android source](reference/index.md) for behavior, conditional controls and layouts beyond visible evidence. Keep website, Play and F-Droid behavior distinct. Capture provenance is uncertain. Flag conflicts and unobserved states.
- Use local components, assets and fictional data. Simulate network, permission, device, account and purchase outcomes. Do not call real services, execute Kotlin, request device access, use real user data or embed reference screenshots. Keep references and license notices intact.

## Acceptance

A baseline candidate needs a successful build, fresh visual review and checks of the important affected interactions, including navigation and return paths. Identify gaps separately. A screenshot alone cannot establish behavior. Preserve working flows and avoid unrelated changes.

The owner decides when to accept remaining limitations, preserve the baseline and begin redesign. Record current evidence, decisions needed and the next action in [CHECKLIST.md](CHECKLIST.md).
