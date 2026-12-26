# Rethink UI prototype

**Start in [AI Studio Build](https://aistudio.google.com/apps)**. Choose Web, use **+ → Import from GitHub**, select **wenli767/rethink-ui-prototype**, and paste the [single Build prompt](BUILD_PROMPT.md). AI Studio creates the runnable React app here. This repository starts as a design reference, without a web scaffold or an Android build.

## First preview

Open directly on populated Home, website release, English, dark theme, compact width. Use the regular full phone/tablet UI. Show the existing interface before changing it. Use **Alt+D** in the focused preview, or hold the Home uptime text for one second on touch, for simulation controls, scenario selection and Reset. These are demo gestures. Keep them off the visible app surface. Provide a keyboard-accessible simulation command for browsers that reserve Alt+D.

1. Read [Appearance](reference/appearance.md) and [Screen behavior](reference/screens.md). Build Home, its overlays and Configure first. Preserve the bottom bar and verify the root Back rule immediately.
2. Use the [local fixtures](reference/scenarios.json) with [simulation rules](reference/simulation.md). Continue through the screen guide in order. The [source index](reference/index.md) identifies the relevant source for each flow. Read only the files for the current screen. Follow the exact code behind controls, including visibility and disabled states. Do not assume that each class is an active screen.
3. Create CHECKLIST.md outside the rendered app. For each route and overlay, record implemented actions, unresolved controls, interaction checks and whether appearance was compared against a genuine matching capture. Do not mark guesses or placeholders complete. Keep a working preview between passes.
4. Leave reference/ untouched. Use React components and local assets. Do not execute Kotlin, bundle reference text into the app, call real services, add analytics, open device settings, request permissions or use actual user data. No generated mockup images. Save the current look before redesigning.

## Reference authority

[Android snapshot c9320978e8](https://github.com/wenli767/rethink-app/tree/c9320978e83d1867ea1e17ab869d61eb3fdfc064) from wenli767/rethink-app, derived from celzero/rethink-app. Preserve notices and [Apache 2.0 license](reference/LICENSE). The snapshot contains the full main UI tree and selected supporting files. Under reference/android/ the original paths are preserved, with .txt appended to Kotlin and XML. The Play and F-Droid RPN files are alternative implementations. Never combine channel-specific screens.

When a summary and actual source disagree, use the matching Android handler for behavior, the composable or XML for layout, and the resolved resources for labels and styles. If evidence is missing, flag the gap in CHECKLIST.md. The older v0.5.8 README images are not the visual baseline. No matching current device capture or successful Build import is claimed here.
