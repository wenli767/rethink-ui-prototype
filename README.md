# Rethink UI prototype

Open the existing project in [AI Studio Build](https://aistudio.google.com/apps). Follow [BUILD_PROMPT.md](BUILD_PROMPT.md) for corrections and [CHECKLIST.md](CHECKLIST.md) for the active queue.

## Corrections and verification

1. **AI Studio** implements requested changes in the relevant React files, checks affected interactions in the preview and runs local checks. Use local fictional data and simulated actions only. Preserve the existing UI outside the requested fixes. Do not run Kotlin, request device permissions, use real services or bundle reference images.
2. **Sync** the React source to `main`. [GitHub Actions](verification/README.md) builds the standalone HTML, renders all 26 states and commits the HTML and images together. Studio can omit generated files.
3. **Independent review** checks [source freshness](verification/README.md) and confirms that `standaloneBlob` in [the manifest](verification/captures/manifest.json) matches the HTML blob on main. Compare the affected PNGs with matching [Android references](reference/captures/README.md) at comparable content width. Ignore system bars, masks, fictional values and minor font differences. Report material issues or missing evidence. Record only current work in the checklist.

## Preview and behavior

Open directly on populated Home, website release, English, dark theme, compact width. Use the regular full phone/tablet UI. Preserve the existing working implementation and use **Alt+D** in the focused preview, or hold the Home uptime text for one second on touch, for simulation controls, scenario selection and Reset. These are demo gestures. Keep them off the visible app surface. Provide a keyboard-accessible simulation command for browsers that reserve Alt+D.

Use [fixtures](reference/scenarios.json), [simulation rules](reference/simulation.md) and the [source index](reference/index.md) as needed. Check important control behavior separately from appearance.

## Reference authority

[Android snapshot c9320978e8](https://github.com/wenli767/rethink-app/tree/c9320978e83d1867ea1e17ab869d61eb3fdfc064) from wenli767/rethink-app, derived from celzero/rethink-app. Preserve notices and [Apache 2.0 license](reference/LICENSE). The snapshot contains the full main UI tree and selected supporting files. Under reference/android/ the original paths are preserved, with .txt appended to Kotlin and XML. The Play and F-Droid RPN files are alternative implementations. Never combine channel-specific screens.

Use matching device captures for visible appearance and the Android source for behavior, conditional access and unseen layouts. Respect channel differences. Document discrepancies in CHECKLIST.md. The older v0.5.8 README images are historical only.
