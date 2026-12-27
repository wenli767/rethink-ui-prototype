# Standalone verification

## Authoritative delivery

GitHub Actions is the authoritative build and acceptance pipeline. After source, tests and the updated checklist are synced to `main`:

1. The workflow installs the exact `package-lock.json` dependencies with `npm ci`, runs `npm run lint`, and builds `rethink-standalone.html`.
2. Playwright/Chromium runs `tests/fidelity.cjs` against that **freshly generated candidate**. A failing check stops delivery; the existing committed standalone and Pages preview remain unchanged.
3. On success, the workflow uploads the tested candidate, verifies its SHA-256, checks that no build/test inputs advanced, and updates `main` with the exact artifact. It creates a separate GitHub Actions bot commit only if the committed file differs; if it already matches, no redundant commit is made. It never force-pushes.
4. The Pages job verifies that main contains the same tested artifact and that the source inputs are still current, then publishes that same artifact as `gh-pages/index.html`.

The workflow serializes runs per ref and cancels superseded runs. It retries a generated-file push once if main moves during the write, but aborts if build inputs changed. The generated-file bot commit uses `GITHUB_TOKEN`, so it does not recursively trigger another push workflow. Documentation-only commits do not trigger this pipeline. Build/test jobs have read-only repository permissions; write permissions are limited to the generated-file and Pages jobs.

For each run, verify that all three jobs (`verify`, `sync-standalone`, `deploy-pages`) succeeded. The digest printed in the run must match the tested artifact and the committed `main/rethink-standalone.html`. The deployed `gh-pages/index.html` must be byte-identical to that same file. Review the Actions log and bot commit if any step fails; do not manually replace the generated file or publish an untested build.

## Optional local diagnostics

For independent local debugging, use Node 22:

1. Run `npm ci`, `npm run lint` and `npm run build`.
2. If Playwright and Chromium are available, run `node tests/fidelity.cjs` against the locally generated standalone.
3. Do not commit a local generated standalone. The CI pipeline owns the canonical artifact and will regenerate it from source.

The checks exercise the standalone file, reject external requests and create no images. The [V9 capture archive](https://github.com/wenli767/rethink-ui-prototype/tree/screenshots-v9/verification/captures) and [Android originals](../reference/captures/) are historical reference material. The screenshot workflow, renderer and generated capture directory have been retired from main.
