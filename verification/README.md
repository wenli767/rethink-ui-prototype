# Standalone screenshots

[View the 390 × 780 screenshots](captures/) · [Source commit, HTML blob and browser](captures/manifest.json) · [Android originals](../reference/captures/)

Compare each PNG with the same name in the Android set, e.g. [Home](captures/home-allowed.png) and [Android Home](../reference/captures/home-allowed.webp). These are real Chromium renders with fictional data. Capture coverage alone does not establish visual fidelity or correct behavior.

Push source changes to `main`. No separate HTML upload is needed. [Capture standalone UI](../.github/workflows/capture-standalone.yml) runs for changes to React source, public assets, build inputs, the standalone file, reference images, capture script or workflow. For a manual rebuild, use **Actions → Capture standalone UI → Run workflow** on `main`.

GitHub runs `npm ci`, lint and a clean build. Chromium opens the freshly generated `rethink-standalone.html` directly. The job commits the HTML, 26 PNGs and manifest together only after capture succeeds. On failure, check Actions before reviewing existing images.

To verify freshness, compare the manifest's `sourceCommit` with current main. The publication commit itself and documentation-only changes are expected. Any later change to build inputs needs a new successful run. Check that `standaloneBlob` equals the current Git blob SHA of the HTML too.

For local capture, run `npm ci` and `npm run build`, then `node tests/capture-standalone.cjs` with Playwright and Chromium available. Set `CHROMIUM_PATH` for a system browser or `CAPTURES` for another output directory.
