# Rethink UI corrections

Use the latest user request to set scope. When asked to continue the current corrections, work through the open items below. Check for edits already present in Studio before changing code. Preserve working behavior and unrelated edits.

## Open for AI Studio

These findings come from the [committed render](https://github.com/wenli767/rethink-ui-prototype/tree/bf41b1c255ec9c1a6228b647377dc57ce4b67fc0/verification/captures) at 390 × 780. Unsynced Studio edits may already address some of them. For each item, implement the remaining fix or give specific evidence that the current code already covers it. If blocked, name the missing file or evidence and continue with independent items.

- [ ] **Anti-censorship** *(pending visual review)* — In `NetworkAndSettingsScreens.tsx`, increase technique row height, text size and space between radio buttons and labels. At phone width the Android Strategy heading and description sit near the bottom, while the prototype already shows several retry choices. Keep all options scrollable.
- [ ] **Settings, Network and Firewall** *(pending visual review)* — Restore vertical spacing, title/description hierarchy and text wrapping in the affected rows. The Network screen exposes Traffic Scope too early. Check shared row styles in `Controls.tsx` before applying any global changes.
- [ ] **Apps** *(pending visual review)* — In `AppsAndFirewall.tsx`, put Exclude before Bypass in the bulk toolbar, keeping each icon, label and action together. Restore the filled filter chips, selected checkmark and spacing between app cards.
- [ ] **Home** *(pending visual review)* — In `HomeScreen.tsx`, make all four RPN labels readable, including STOPPED. In `HomeCharts.tsx`, increase the visibility of active dots while keeping inactive dots faint and intensity data-driven. Preserve chart interactions and fictional data.
- [ ] **Network logs** *(pending visual review)* — In `StatsAndLogsScreens.tsx`, increase search field height and search, filter and delete icon sizes. Show the Android console icon clearly without a double ring. Preserve the console route.
- [ ] **Icons** *(pending visual review)* — In the mode sheet in `HomeOverlays.tsx`, use the shield for DNS and Firewall instead of Wi-Fi. Check the affected Settings and Network rows against their Android icons. Keep existing handlers.

## Handoff

Mark implemented items **pending visual review** and leave unresolved items open. Report changed files, relevant preview checks, lint and build results. Sync the changed source when requested. GitHub Actions rebuilds the HTML and captures the screens. A successful build or capture run only establishes that step.

After sync, the reviewer checks [capture freshness](verification/README.md) and inspects matching image pairs before closing items. Keep only current work here. The [eight earlier reviews and outstanding secondary checks](https://github.com/wenli767/rethink-ui-prototype/blob/bf41b1c255ec9c1a6228b647377dc57ce4b67fc0/CHECKLIST.md) remain available in Git history.
