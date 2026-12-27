# Rethink UI prototype

Open the existing React project in [AI Studio Build](https://aistudio.google.com/apps). Confirm the workspace includes the [26 Android captures](reference/captures/README.md) and use [BUILD_PROMPT.md](BUILD_PROMPT.md). If the folder is missing, sync the current main branch before starting.

## First preview

Open directly on populated Home, website release, English, dark theme, compact width. Use the regular full phone/tablet UI. Preserve the existing working implementation and use **Alt+D** in the focused preview, or hold the Home uptime text for one second on touch, for simulation controls, scenario selection and Reset. These are demo gestures. Keep them off the visible app surface. Provide a keyboard-accessible simulation command for browsers that reserve Alt+D.

1. Read [CHECKLIST.md](CHECKLIST.md) first and resume at the next incomplete or materially deficient flow. Do not rebuild screens already implemented and sufficiently similar. Use Home as the initial visual baseline: open the [protected Home screenshot](reference/captures/home-allowed.webp), read [Appearance](reference/appearance.md) and [Screen behavior](reference/screens.md), then preserve the existing bottom bar and root Back behavior.
2. Use the [local fixtures](reference/scenarios.json) with [simulation rules](reference/simulation.md). Continue through the screen guide in order. The [source index](reference/index.md) identifies the relevant source for each flow. Read only the files for the current screen. Follow the exact code behind controls, including visibility and disabled states. Do not assume that each class is an active screen.
3. Update CHECKLIST.md outside the rendered app. Record material visual mismatches, important interaction checks and unresolved gaps. Aim for an overall appearance that is recognizably the same as the Android app; minor spacing, alignment and rendering differences are acceptable. Do not spend time on pixel-level polishing once a screen is substantially similar. Keep a working preview between passes.
4. Leave reference/ untouched. Use React components and local assets. Do not execute Kotlin, bundle reference text into the app, call real services, add analytics, open device settings, request permissions or use actual user data. No generated mockup images or before-and-after presentation deliverables. Do not redesign.

## Reference authority

[Android snapshot c9320978e8](https://github.com/wenli767/rethink-app/tree/c9320978e83d1867ea1e17ab869d61eb3fdfc064) from wenli767/rethink-app, derived from celzero/rethink-app. Preserve notices and [Apache 2.0 license](reference/LICENSE). The snapshot contains the full main UI tree and selected supporting files. Under reference/android/ the original paths are preserved, with .txt appended to Kotlin and XML. The Play and F-Droid RPN files are alternative implementations. Never combine channel-specific screens.

Use matching device captures for visible appearance and the Android source for behavior, conditional access and unseen layouts. Respect channel differences. Document discrepancies in CHECKLIST.md. The older v0.5.8 README images are historical only.
