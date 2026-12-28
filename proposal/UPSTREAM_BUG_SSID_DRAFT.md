# Copyable upstream issue — SSID editor controls inaccessible

**Suggested title:** RPN: Wi-Fi SSID editor hides Add / Save controls on compact layout

## Environment and evidence
**User-reported issue in the original Android app; not independently reproduced.** Android version, device viewport, app version/build channel, subscription state and keyboard are not yet recorded. Please request these when triaging. Redact real SSID names from captures.

## Reproduction to verify
1. Navigate to RPN → one location → Wi-Fi-only automation / SSID identifier editor.
2. Focus the SSID field; enter a fictional test identifier and choose a match type.
3. Try to locate and activate **Add**, then **Save**, with the soft keyboard visible.
4. Dismiss the keyboard, scroll, try again, then repeat with larger font/compact display.

**Reported actual result:** required actions are hidden and the SSID cannot be added.

**Expected result:** Add, Save and Cancel are discoverable, visibly reachable with the IME open or via an obvious scroll route, and operable with touch and accessibility services. A valid identifier appears in the draft list and is persisted only after Save. Empty/duplicate entries report a clear error; Cancel and Back protect uncommitted edits.

## Impact
Task-blocking for location-specific Wi-Fi automation; the configuration appears available but cannot be completed through the visible UI.

## Technical investigation, not a diagnosis
The [pinned Compose content](https://github.com/wenli767/rethink-ui-prototype/blob/main/reference/android/app/src/main/java/com/celzero/bravedns/ui/compose/rpnconfig/RpnSsidContent.kt.txt) defines Add, Cancel and Save. Existence in source does not establish their visibility on the affected original installed version. Inspect the current upstream implementation, dialog sizing, scrolling, insets and IME handling before selecting a fix.

## Acceptance
- Add and Save remain reachable at supported phone sizes, orientations and large font scales, with keyboard shown/hidden.
- A new identifier can be added, saved and verified after reopening the editor.
- Empty and duplicate validation, Cancel, Back and deletion confirmation behave safely.
- No real SSID/account information is included in public regression fixtures.

**Full design RFC and proposed flow:** https://github.com/wenli767/rethink-ui-prototype/blob/main/UI_UX_PROPOSAL.md#flow-c-add-a-wi-fi-ssid-identifier

**Status:** Draft only; no upstream issue submitted.