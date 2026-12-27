# Rethink UI handoff

Start with [the current handoff](CHECKLIST.md) on `wenli767/rethink-ui-prototype` main. Read the [charter](CHARTER.md) before changing scope or judging acceptance. Use the [README](README.md) for commands and reference paths. The owner's latest request takes precedence.

## When asked to continue

Read **Next** and act only on the work assigned there. If another role is next, identify that role and its task. Do not repeat implementation while review is pending. The owner can reassign any role.

- **Coordinator (ChatGPT)** handles scope, cross-tool blockers, repository health and automation. Record consequential decisions and their reasons in the charter when approved.
- **Implementer (AI Studio)** works on items marked **Needs implementation** or explicitly assigned by the owner. Preserve unsynced edits. Use the Studio preview for rapid visual and interaction feedback; add or update focused regression tests with source changes. Do not edit or regenerate `rethink-standalone.html`, run the production build, install Playwright/Chromium, or publish. Mark implemented items **Pending review** and sync source, tests and checklist to main. The owner initiates Studio-to-GitHub sync; GitHub Actions is the authoritative build and verification pipeline.
- **GitHub Actions** runs `npm ci`, type checking, the production build and Chromium regression suite against the freshly generated candidate. Only after those checks pass does it ensure main contains that exact tested standalone: it creates a separate bot commit only when the committed file differs, otherwise avoiding a redundant commit, then publishes the same artifact to GitHub Pages. It serializes runs, cancels superseded runs and refuses to publish if build inputs advance during verification.
- **Reviewer (GPT-6)** follows the [verification guide](verification/README.md). Wait for the relevant Actions run to pass, inspect its build and Chromium results, verify the generated-file bot commit and compare the Pages artifact with the tested standalone. Test relevant return paths and compare with the approved baseline where useful. Record the revision, evidence and limitations. Return specific defects as **Needs implementation** or hand the milestone to the owner for review. Do not generate screenshots.

## Leaving a handoff

Update [CHECKLIST.md](CHECKLIST.md) when work changes state. Replace the summary with the verified result, evidence, any blockers, and **one next role and action**. Keep unresolved work. Use Git history for completed rounds. Keep chat transcripts, personal data and credentials out of this public repository.

Check main before writing. Reconcile newer edits without overwriting them. If a read fails, identify the missing path, mark only affected work **Blocked**, and continue independent checks. If the workspace is stale, preserve local edits and sync before relying on its queue. A local change remains unshared until pushed. Verify writes on GitHub. For read-only work or unavailable write access, report the pending handoff and its limits instead of claiming it was saved.
