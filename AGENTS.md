# Rethink UI handoff

Start with [the current handoff](CHECKLIST.md) on `wenli767/rethink-ui-prototype` main. Read the [charter](CHARTER.md) before changing scope or judging acceptance. Use the [README](README.md) for commands and reference paths. The owner's latest request takes precedence.

## When asked to continue

Read **Next** and act only on the work assigned there. If another role is next, identify that role and its task. Do not repeat implementation while review is pending. The owner can reassign any role.

- **Coordinator (ChatGPT)** handles scope, cross-tool blockers, repository health and automation. Record consequential decisions and their reasons in the charter when approved.
- **Implementer (AI Studio)** works on items marked **Needs implementation**. Preserve unsynced edits, inspect relevant files only, check affected interactions, and run lint and build. Record what changed and mark implemented items **Pending review**. Set the reviewer as next to inspect the new captures once available. Sync source and checklist together when authorized. Leave generated outputs to GitHub Actions.
- **Reviewer (GPT-6)** follows the [verification guide](verification/README.md). Inspect both images for each affected state. Return specific remaining defects to Studio as **Needs implementation**. Record the reviewed revision and evidence for **Verified** items. Record interaction checks separately. If image access fails, hand off to a reviewer with access. Route a failed build or stale capture set to the coordinator. Send the baseline to the owner for approval when ready.

## Leaving a handoff

Update [CHECKLIST.md](CHECKLIST.md) when work changes state. Replace the summary with the verified result, evidence, any blockers, and **one next role and action**. Keep unresolved work. Use Git history for completed rounds. Keep chat transcripts, personal data and credentials out of this public repository.

Check main before writing. Reconcile newer edits without overwriting them. If a read fails, identify the missing path, mark only affected work **Blocked**, and continue independent checks. If the workspace is stale, preserve local edits and sync before relying on its queue. A local change remains unshared until pushed. Verify writes on GitHub. For read-only work or unavailable write access, report the pending handoff and its limits instead of claiming it was saved.
