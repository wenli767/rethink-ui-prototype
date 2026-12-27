# Standalone screenshots

[View the 390 × 780 screenshots](captures/) · [Source commit, HTML blob and browser](captures/manifest.json) · [Android originals](../reference/captures/)

Compare each PNG with the same name in the Android set, e.g. [Home](captures/home-allowed.png) and [Android Home](../reference/captures/home-allowed.webp). These are real Chromium renders with fictional data. Inspect both images at comparable content width. Ignore system bars, privacy masks and fictional values. Compare only overlapping regions of scrolling captures. Use the [capture guide](../reference/captures/README.md) and [charter](../CHARTER.md) for interpretation. Record unavailable evidence and behavior checks separately in [the handoff](../CHECKLIST.md).

Push source changes to `main`. No separate HTML upload is needed. [Capture standalone UI](../.github/workflows/capture-standalone.yml) runs for changes to React source, public assets, build inputs, the standalone file, reference images, capture script or workflow. For a manual rebuild, use **Actions → Capture standalone UI → Run workflow** on `main`.

GitHub runs `npm ci`, lint and a clean build. Chromium opens the freshly generated `rethink-standalone.html` directly. The job commits the HTML, 26 PNGs and manifest together only after capture succeeds. On failure, check Actions before reviewing existing images.

## Screenshot versions

Read `version` in the [current manifest](captures/manifest.json). For “compare v3 against v2”, open each Git tag (`screenshots-v3`, `screenshots-v2`) and match the same filenames under `verification/captures/`. Compare each with its Android original under `reference/captures/` at that tag. Flag any change in the original. Report improvements, regressions and remaining differences with both version names.

[All tags](https://github.com/wenli767/rethink-ui-prototype/tags) · [v1](https://github.com/wenli767/rethink-ui-prototype/tree/screenshots-v1/verification/captures) · [v2](https://github.com/wenli767/rethink-ui-prototype/tree/screenshots-v2/verification/captures)

The v1 and v2 tags are artifact archives. Each manifest includes the original `captureCommit` for access to the full repository at that point. Subsequent tags point to the publishing commits. GitHub Actions increments the number when the standalone HTML, any PNG or any Android WebP changes. Identical rebuilds keep the same tag and can refresh the source commit in the main manifest. The workflow publishes new tags and the capture commit together. Never move an existing tag.

## Before reviewing

1. Pin the current main commit and read its [manifest](captures/manifest.json). Confirm a successful capture run for `sourceCommit`. Check changes since that source. The generated files from that run and subsequent documentation edits are expected. If source, build inputs, capture script, workflow or reference images changed afterward, wait for fresh captures.
2. Confirm `standaloneBlob` matches the Git blob SHA of [the HTML](../rethink-standalone.html) at the pinned revision. Match the manifest names to both folders by filename stem. If a check fails, report the gap and keep affected items open.
3. Use the pinned revision for the comparison. Record the version and pinned revision with the findings. Recheck main before handing off so newer work cannot inherit an older verdict.

For local capture, run `npm ci` and `npm run build`, then `node tests/capture-standalone.cjs` with Playwright and Chromium available. Set `CHROMIUM_PATH` for a system browser or `CAPTURES` for another output directory.
