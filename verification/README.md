# Standalone verification

1. Run `npm ci`, `npm run lint` and `npm run build`. Check that `dist/index.html` and [rethink-standalone.html](../rethink-standalone.html) are identical. Include the latter with source changes. No workflow regenerates it after a push.
2. Open the file directly in Chromium. Test changed paths, Back, empty states and theme changes. With Playwright available to Node, run `node tests/fidelity.cjs`. Optionally set `CHROMIUM_PATH` to a local Chromium binary. The checks read the standalone file, reject external requests and create no images.
3. Record the tested revision or HTML blob and known limits in [the handoff](../CHECKLIST.md). After publishing, compare the downloaded file with the tested build.

The [V9 capture archive](https://github.com/wenli767/rethink-ui-prototype/tree/screenshots-v9/verification/captures) and [Android originals](../reference/captures/) are historical reference material. The screenshot workflow, renderer and generated capture directory have been retired from main.
