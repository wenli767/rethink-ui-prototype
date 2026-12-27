# Standalone screenshots

[View the 390 × 780 screenshots](captures/) · [Source commit, HTML blob and browser](captures/manifest.json) · [Android originals](../reference/captures/)

Compare each PNG with the same name in the Android set, e.g. [Home](captures/home-allowed.png) and [Android Home](../reference/captures/home-allowed.webp). These are real Chromium renders with fictional data. Capture coverage alone does not establish visual fidelity or correct behavior.

The capture script opens the committed `rethink-standalone.html` directly. After changing React, regenerate and commit that file to update the screenshots. The workflow runs on changes to the bundle, capture script, references or workflow on main. To run it manually, select **Actions → Capture standalone UI → Run workflow** on main. Only a successful capture of all 26 states should replace the previous set. Check the manifest against the current HTML if a run fails.

For a local run with Playwright and Chromium available, run `node tests/capture-standalone.cjs` at the repository root. Set `CHROMIUM_PATH` for a system browser or `CAPTURES` for another output directory.
