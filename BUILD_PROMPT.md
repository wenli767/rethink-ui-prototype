Implement the user's latest requested corrections in the existing React app. For “continue” or “retry”, use the open items in CHECKLIST.md. A previous review never overrides a new request.

Preserve existing edits and behavior. Read only relevant source files. If a read fails, record the path, skip repeated attempts and continue independent fixes. Leave reference/, verification/ and the capture workflow alone. No redesign.

Run npm run lint and npm run build. Report each item's outcome, changed files and blockers. Sync source changes only when requested. GitHub Actions rebuilds the standalone HTML and generates screenshots from main. No separate HTML upload is required. The reviewer handles visual acceptance.
