# Copyable upstream issue — RPN tab opens unexpected settings child

**Suggested title:** RPN bottom tab unexpectedly opens settings instead of RPN dashboard

## Environment and evidence
**User-reported behavior in the original Android app; not independently reproduced.** Installed Rethink version, build channel (Play/F-Droid/other), entitlement and route state are unknown. Please capture those before attributing a code cause.

## Reproduction to verify
1. From Home (and separately Stats and Configure), tap **RPN** in the bottom navigation.
2. Open an RPN location's settings, then switch to another primary tab.
3. Tap **RPN** again; repeat after a fresh launch and, where possible, across valid/expired/inactive entitlement states.

**Reported actual result:** the primary RPN tab repeatedly opened an RPN settings page, rather than the main dashboard/location-selection screen.

**Expected result:** the primary tab leads predictably to the RPN dashboard for eligible users. Other states show a clearly labeled offer, recovery or unavailable message. Returning to a previously opened child can be intentional. Record first entry, resume and active-tab reselection separately. Back and tab changes preserve sensible caller context.

## Impact
The RPN tab does not consistently do what the navigation label promises, making the main RPN screen difficult to reach and users uncertain about where they are.

## Technical investigation, not a diagnosis
The [pinned Home bottom-navigation handler](https://github.com/wenli767/rethink-ui-prototype/blob/main/reference/android/app/src/main/java/com/celzero/bravedns/ui/HomeScreenActivity.kt.txt) contains entitlement-dependent routing to RPN destinations, but does **not** establish the cause of the observed unexpected settings page. Check the **current** upstream navigation graph, route reuse and activity state for the specific installed build.

## Acceptance
- First entry opens the correct root or gate. Reselecting the active tab returns to root after protecting drafts.
- RPN settings is a child reached through a deliberate control; visible Back and Android Back return correctly.
- Switching tabs and coming back does not trap the user in settings or duplicate dashboard/checkout routes.
- Valid, expired, unavailable and inactive scenarios are exercised independently.

**Full design RFC and proposed flow:** https://github.com/wenli767/rethink-ui-prototype/blob/main/UI_UX_PROPOSAL.md#flow-b-rpn-tab-and-location-navigation

**Status:** Draft only; no upstream issue submitted.