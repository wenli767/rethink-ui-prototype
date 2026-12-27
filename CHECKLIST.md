# Rethink UI · current handoff

**Next — Implementer (AI Studio).** Correct the four remaining visually deficient screens: `about`, `firewall`, `home-interval`, and `network`. Preserve the 21 substantially similar screens. After the targeted fixes, sync source and checklist, run the normal build, and let GitHub Actions publish fresh captures for GPT-6 review. The owner has not approved the baseline yet.

**V6 visual review.** Reviewed all 14 PNGs that changed from V5 against their matching Android originals. The other 12 PNGs are byte-identical to V5; all 26 Android WebP originals are also unchanged, so prior visual findings carry forward for those 12 pairs. V6 is published at [screenshots-v6](https://github.com/wenli767/rethink-ui-prototype/tree/screenshots-v6/verification/captures). Capture source: [`5c5c42e`](https://github.com/wenli767/rethink-ui-prototype/commit/5c5c42ec2517a744573a459c02e66e6fe46c7e15). Published main: [`a8ce594`](https://github.com/wenli767/rethink-ui-prototype/commit/a8ce5941b9b054f27a61fb3e6487af4b9b947b9f). [Run 52065223525](https://github.com/wenli767/rethink-ui-prototype/actions/runs/52065223525) succeeded: standalone build, Chromium preparation, fresh rendering/coverage verification and publication all passed. Manifest version is `screenshots-v6`, source commit matches, standalone HTML blob matches the published HTML, and all 26 PNG/WebP pairs are present.

## Visual outcomes

**Substantially similar in the visible overlap (21):** `anti-censorship`, `apps`, `blocked-apps`, `blocked-domains`, `configure`, `dns`, `dns-blocklists`, `firewall-universal`, `home-allowed`, `home-allowed-alt`, `home-blocked`, `home-mode`, `home-paused`, `home-stopped`, `logs-network`, `proxy`, `rpn-account`, `rpn-dashboard`, `rpn-location`, `rpn-purchase`, `settings`.

**Materially deficient (4):** `about`, `firewall`, `home-interval`, `network`.

**Incomplete evidence (1):** `stats`. Its 780px render shows the summary, allowed apps, blocked apps and the beginning of contacted countries. The Android long capture also shows lower country, domain and IP sections. Do not mark the full Stats screen verified.

**Separate capture still missing:** `rpn-dashboard.png` is the full-screen dashboard opened from the Home RPN card, correctly without bottom navigation. The root RPN tab is a different `ServerSelectionScreen isRoot` destination with bottom navigation. The automated capture test exercises tab selection and return/reload paths, but there is no screenshot of the root RPN tab. Its visual fidelity remains unverified.

## Needs implementation

1. **About — `about`:** Contributors is now below the fold, but the Check for app updates row is clipped by the bottom navigation. Adjust the vertical spacing slightly so the complete row is visible, as in Android.
2. **Firewall — `firewall`:** Description wrapping improved, but the Universal card remains too tall and pushes the Per App heading/card noticeably lower than Android. Reduce excess row/card vertical space while preserving the correct text wrapping and typography.
3. **Home interval — `home-interval`:** App icons and one total per row are now present, but the rows are still individual filled rounded cards instead of Android's unboxed list rows. All totals are pink; color each total according to its allowed/blocked status (blue for allowed, pink for blocked). Preserve the two top summary cards.
4. **Network — `network`:** Text wrapping is closer, but the final Do not route carrier IPs row is clipped at the bottom of the capture. Reduce row height/spacing enough to show the complete row and switch within the same visible area as Android.

## Verified improvements and remaining minor differences

- **Home:** Both Allowed and Blocked totals are now visible together, with the inactive total dimmed. The blocked-app stack uses overlapping icon badges and overflow count.
- **Blocked Apps/Domains:** Counts, app icons, blocked totals, reasons, attribution and relative timestamps are now represented. The fictional counts and identities need not match Android.
- **RPN Account/Purchase:** Cancelled status, larger plan card and tier hierarchy now closely match the Android captures.
- **Firewall Universal, Home mode and Network Logs:** These three previously preserved screenshots changed in V6 and were inspected. Their visible layouts remain substantially similar.
- Some app artwork in Apps, Blocked Apps/Domains and Network Logs is generic rather than the exact Android app icon. Treat this as a secondary fidelity improvement; the primary row structures and information hierarchy now match.
- The unknown-source rule icon in `firewall-universal` still differs from Android's unknown-app symbol.
- `configure`, `dns` and `rpn-location` are scrolling captures; only the visible overlapping portions were reviewed.

## Interaction checks

The V6 GitHub Actions capture job passed its scripted capture/coverage process. This review was visual; it did not perform additional manual interaction checks. Keep navigation, state changes, dialogs and return paths separate from visual verification.

[Handoff rules](AGENTS.md) · [Verification guide](verification/README.md) · [V6 captures](https://github.com/wenli767/rethink-ui-prototype/tree/screenshots-v6/verification/captures)
