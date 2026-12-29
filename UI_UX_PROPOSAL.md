# Rethink Android UI/UX redesign proposal

## The problem

It can be hard to tell where a tap will take you in Rethink, or how to get back to the screen you were using. The clearest example for me is the **RPN tab**. I expected to see the dashboard and available locations. Instead, I kept landing in settings. From that screen, I couldn’t tell whether I had resumed an earlier task or opened the main RPN page.

The same question comes up across the app. Is this a main destination, a detail page or a temporary choice? If each kind of screen has a recognizable layout and a predictable way out, people can explore settings without having to learn a different navigation pattern in each section.

Home presents a related challenge. When an app stops working, I want to know **whether protection is running, what just happened and where to check why**. A burst of dots shows when traffic was blocked. App icons suggest which apps were affected. The policy summary shows configured restrictions. Connecting those clues takes a separate investigation.

[Try the interactive prototype](https://wenli767.github.io/rethink-ui-prototype/) · [Compare the designs](#home-before-and-after) · [Walk through three tasks](#three-tasks-to-try)

## Design objectives

- **Give screens consistent roles.** Keep the five main destinations in familiar positions. Make it clear when a page belongs to a parent and when a temporary choice can be dismissed.
- **Make status easy to scan.** Keep protection, DNS and routing health visible together, including when a service is stopped or failing.
- **Make recent activity understandable.** Show which app was affected, when it happened and what the count represents. Keep trends and full logs available.
- **Make exploration reversible.** Preserve the user's place across screens. Separate inspecting a decision from changing future behavior.

The proposal keeps Rethink’s five main destinations, status vocabulary and advanced controls. The ideas below can be evaluated independently.

## A consistent way in and out

| Screen type | Proposed behavior | Example |
| --- | --- | --- |
| Main destination | Show the section title and selected tab. Reselecting the tab returns to its starting page after any unsaved edits are resolved. | RPN dashboard for an eligible account |
| Detail or editor | Show a named page with a visible Back arrow. Back returns to the actual caller. Keep primary tabs available on ordinary pages. | Location settings or the Wi-Fi network editor |
| Short choice | Open a sheet with a visible Close control. Back dismisses the sheet first. | Protection mode picker |
| Consequential decision | Explain the scope and provide explicit confirmation and cancellation. | Temporarily allowing an entire app |

**How this applies to RPN.** On first entry, show the dashboard or an explicit account or availability message. When returning from another tab, resume the previously opened location if it is still valid. Tapping RPN again returns to the root. This preserves work while providing a way out even several pages deep.

**Why full pages matter.** In the Wi-Fi network editor, I couldn’t see the Add and Save controls, so I couldn’t add a network. A full page gives the list room to scroll. Keep the actions reachable with the keyboard open, and distinguish adding a draft entry from saving the complete list.

These are reported experiences in the context of [the 0.5.9 proposal](https://github.com/celzero/rethink-app/issues/3381). The cause of the RPN behavior and the keyboard’s role in the editor still need device verification. [RPN and Wi-Fi walkthroughs](proposal/INTERACTION_SPEC.md#flow-b-rpn-tab-and-location-navigation)

## Home before and after

| Before · recreation of the Android layout | After · proposed Home layout study |
| --- | --- |
| ![Home with a blocked-app icon group, 24-hour dot grid and separate app policy summary](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/1899659b0abc837eb0c835b6fe16cdf752ce99f8/verification/captures/home-blocked.png) | ![Home with paired status cards, time controls and a list of named apps with recent blocks](proposal/captures/proposed-home-matched-recreation.png) |

Both images are web captures at 390 × 780 with RPN active. The [original Android capture](reference/captures/home-blocked.webp) shows the source layout. The right image predates the [live prototype’s](https://wenli767.github.io/rethink-ui-prototype/) spacing and typography refinements. The selected time windows differ, so compare the layout and labels, not the totals.

### What changes, from top to bottom

**1. Protection and health.** The original title occupies a line above the protection message. The proposed header brings the name, status and uptime together. DNS and app permissions sit above universal rules and routing health. The rule card exposes Firewall, IP and Domain counts together. At large text sizes the header should wrap before any warning is clipped.

**2. Configured policy and recent events.** The original app fraction sits below the chart, away from the blocked-app icons. The proposed **Apps allowed** card describes configuration. The **Blocked** list below it names apps with recent events. An app can have network access and still have a particular lookup blocked.

**3. Investigation and trends.** A list makes a recent incident easier to locate by name. It also gives up the original chart’s immediate overview. The [graph option](proposal/INTERACTION_SPEC.md#home--dot-grid-versus-listline-graph) lets people compare both decisions without losing the selected range. Apps and domains count distinct identities. Network and DNS count events. These totals overlap.

**4. Inspection and action.** The row opens evidence. A separate temporary action names the app, asks for confirmation and shows when the change expires. This adds a step for frequent users, so it is worth testing whether the extra clarity prevents accidental changes.

## Three tasks to try

Use the [web demo](https://wenli767.github.io/rethink-ui-prototype/) in a fresh session. It contains fictional activity. No VPN or device settings change.

### Check whether an app was affected

**Existing route.** Home shows a 24-hour pattern and a separate blocked-app summary. App details and logs provide more information.

**Try the proposal.** Select **10m**, look for **Maps** under **Blocked**, then switch between the graph and list. The same interval stays selected. A user who came to check a trend can still reach the original 24-hour charts from graph details.

### Check a setting without losing your place

**Earlier prototype.** Opening a child page hid the main tabs. Switching tabs cleared the previous route in the [v1.5 web build](Rethink_UI_v1.6_Navigation_Plan.md). A person checking a DNS setting could lose their place. This comparison concerns the web prototype. Android behavior needs a separate device check.

**Try the proposal.** With **10m** selected, open **Configure → DNS**. Tap **Home** to return to the ten-minute view. Tap **Configure** to resume DNS. Tap **Configure** again to return to its main page.

Keep a visible Back arrow on child pages. Back dismisses a short choice before leaving its parent. Protect unsaved edits before resetting a tab. Resuming a child can surprise someone expecting the tab root, so test that behavior explicitly. [Navigation and draft examples](proposal/INTERACTION_SPEC.md#flow-d-configure-child-back-and-short-choice-sheets)

### Explain a block before changing anything

**Existing Android route.** Firewall Assist opens app details by UID. Rethink already provides DNS and connection explanations. The app shortcut does not carry the summary’s 15-minute cutoff into app details.

**Try the proposal.** On Home choose **1w → Maps → the first host1.example connection**. The example includes 41 blocked requests from less than a week of available history. The selected event records a mobile policy block. Open **Review current settings**, enable mobile data in the simulation and go Back. The past decision stays visible even though the linked setting is gone.

A smaller Android experiment could keep the existing app shortcut and add **View requests** for the same 15-minute window. [Illustrated example and implementation notes](proposal/NATIVE_COMPATIBILITY.md#following-a-blocked-app-count)

## What could be adopted independently?

| Change | What can stay | What needs verification on Android |
| --- | --- | --- |
| Home hierarchy | Existing protection, resolver, policy and proxy information | Long labels, text scaling, non-color warnings and compact devices |
| Activity list and optional graph | Existing log sources, Stats and detailed charts | Query cost, incomplete history, large logs, disabled logging and count consistency |
| Navigation and Back | Five destinations and existing settings | System Back, rotation, process recreation, dirty drafts and account-dependent routes |
| Decision details | Existing DNS and connection sheets | Historical reasons, missing records, shared app identities and safe action scope |

The [interaction reference](proposal/INTERACTION_SPEC.md) covers the wider design, navigation tree, accessibility and reported Android issues. The [native compatibility notes](proposal/NATIVE_COMPATIBILITY.md) trace one investigation example to Android source. The web prototype establishes interaction intent. No native implementation or measured usability improvement is claimed.

## How to evaluate the design

Compare the same tasks with equivalent history, time window, theme and screen size. Alternate which design people see first. Start with observation before offering hints.

| Ask someone to… | Watch for… |
| --- | --- |
| Check whether protection is active and identify a failing route | Confusion between overall protection and individual service health |
| Find the app affected by a recent block and explain one event | Correct app, time range and cause, including whether they mistake a request for an app-wide restriction |
| Visit DNS settings and return to the investigation | Wrong turns, lost selections or unintended changes |

Record completion, wrong turns, time and explanation accuracy. Repeat on a compact phone with enlarged text and TalkBack. The [Android references](reference/captures/README.md) come from an unverified build and channel. The [browser checks](tests/fidelity.cjs) cover the simulation. Neither establishes how people will use a current Android release.

**Feedback welcome.** What do you most need to see immediately on Home? Which part of the existing experience would you want to preserve as we explore these changes?
