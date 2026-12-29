# Android implementation notes for the Rethink redesign

[Proposal](../UI_UX_PROPOSAL.md) · [Web interaction reference](INTERACTION_SPEC.md)

This review uses [celzero/rethink-app at 56a8d28](https://github.com/celzero/rethink-app/tree/56a8d28a393ab9aaac76433d9b4cecad248631be). The links identify reusable behavior and possible integration points. No Android build or device test was performed.

## Navigation, RPN and Wi-Fi

The following observations describe the pinned source. The installed build and runtime state behind the reports have not been reproduced. Confirm those before deciding whether a change belongs in routing, layout or both.

| Area | Existing Android behavior in source | Proposed check or change |
| --- | --- | --- |
| Tabs and Back | [HomeScreenActivity](https://github.com/celzero/rethink-app/blob/56a8d28a393ab9aaac76433d9b4cecad248631be/app/src/main/java/com/celzero/bravedns/ui/HomeScreenActivity.kt#L1100-L1126) has a Back handler that goes Home from other destinations and exits at Home. | Trace which handler owns Back in each child and dialog. For the approved redesign, every tab selection opens the root while Back stays contextual within a task. Guard unsaved edits before cross-tab selection or reselect; check rotation and process recreation independently. |
| RPN entry | The [selection handler](https://github.com/celzero/rethink-app/blob/56a8d28a393ab9aaac76433d9b4cecad248631be/app/src/main/java/com/celzero/bravedns/ui/HomeScreenActivity.kt#L1134-L1212) treats the dashboard and offer as RPN destinations and skips a repeat selection there. Alpha builds show an availability message. Valid and expired subscriptions route to the dashboard. | Record the destination on first entry, after visiting settings, after switching tabs and after reselecting. The approved web behavior is always root on a tab tap, subject to unsaved-edit confirmation; this is not yet a verified Android behavior. Preserve eligibility checks. Discard stale purchase pages after entitlement changes. |
| Wi-Fi editor | [Compose content](https://github.com/celzero/rethink-app/blob/56a8d28a393ab9aaac76433d9b4cecad248631be/app/src/main/java/com/celzero/bravedns/ui/compose/rpnconfig/RpnSsidContent.kt#L58-L109) already uses keyboard and safe-area padding and defines Add, Cancel and Save. [Draft state](https://github.com/celzero/rethink-app/blob/56a8d28a393ab9aaac76433d9b4cecad248631be/app/src/main/java/com/celzero/bravedns/ui/compose/rpnconfig/RpnSsidState.kt#L16-L36) rejects blank and duplicate names. | Check actual visibility with a long list, keyboard and larger text. Try a layout correction before moving to a full page. Preserve match types, permissions and the difference between adding to a draft and saving. |
| Other editors | The [12 web conversions](INTERACTION_SPEC.md#screen-roles) describe prototype changes. Native screens may already support parts of these flows. | Compare each existing native entry and return path first. Keep short choices in sheets. Use a page when content, keyboard or nested navigation prevents completing the task. |

## Home and activity

- **Status.** Keep protection, DNS response, app permissions and tunnel health independent. Verify stopped, paused, offline, partial failure and multiple transports against actual service state. A protected header alone cannot establish that every route works.
- **Activity.** [Home’s interval handling](https://github.com/celzero/rethink-app/blob/56a8d28a393ab9aaac76433d9b4cecad248631be/app/src/main/java/com/celzero/bravedns/ui/fragment/HomeScreenFragment.kt#L2351-L2398) maps the grid to time buckets and opens interval details. Preserve this route. A list needs recent events grouped by identity and decision. Derive list and graph windows from the same clock. Distinct app and domain totals cannot be reconstructed by adding bucket counts. Keep connection and DNS counts separate.
- **Accessibility.** Reuse native text roles, icons and status terms. At normal handset sizes, keep the Home graph and labels fully visible without page scrolling and restrict list scrolling to its activity rows while filters and actions remain accessible. For short viewports or enlarged text, fall back to accessible page scrolling rather than clipping. Check the [visual reference and device matrix](INTERACTION_SPEC.md#visual-and-touch-reference) at 320/390 CSS px equivalents with TalkBack, keyboard focus, expanded text and real system insets. A browser layout test cannot validate Android lifecycle or keyboard behavior.

## Suggested adoption order

1. Reproduce the RPN and Wi-Fi reports with build channel, entitlement, route and keyboard state recorded. Resolve independently reproducible defects without tying them to a redesign.
2. Trial a single navigation path and editor. Continue only if Back, drafts and return destinations survive the device tests.
3. Evaluate Home status cards and the activity list separately. Retain the detailed logs. Compare graph comprehension before considering a default view. The request example below is optional and can use the existing 15-minute summary.

## Following a blocked app count

One option is to add **View requests** beside each blocked app in Firewall Assist. This would open the DNS and connection records counted for that app in the same 15-minute window. Tapping the row would still open app details. Allow and Revoke would keep their current behavior.

Rethink already explains individual blocks. The proposed change connects a count to those explanations. For example, someone investigating Maps could check whether a specific request was blocked by a mobile data policy before deciding whether to change anything.

![Current and proposed paths for investigating a Maps block](captures/firewall-assist-paths.svg)

[Related report #2079](https://github.com/celzero/rethink-app/issues/2079) describes an unexplained block. Its cause and relevance to this route are unconfirmed.

## Existing Android path

| Source | What it does | Implication |
| --- | --- | --- |
| [HomeScreenFragment](https://github.com/celzero/rethink-app/blob/56a8d28a393ab9aaac76433d9b4cecad248631be/app/src/main/java/com/celzero/bravedns/ui/fragment/HomeScreenFragment.kt#L500-L505) and [FirewallAssistBottomSheet](https://github.com/celzero/rethink-app/blob/56a8d28a393ab9aaac76433d9b4cecad248631be/app/src/main/java/com/celzero/bravedns/ui/bottomsheet/FirewallAssistBottomSheet.kt#L1315-L1331) | Home opens Firewall Assist. The app shortcut passes a UID to AppInfoActivity and dismisses the sheet. | Keep the shortcut. A second action must retain the parent state or restore it on return. |
| [AppInfoActivity](https://github.com/celzero/rethink-app/blob/56a8d28a393ab9aaac76433d9b4cecad248631be/app/src/main/java/com/celzero/bravedns/ui/activity/AppInfoActivity.kt#L1032-L1054) | App-specific domain and IP routes accept UID and blocked filters. These calls carry no Firewall Assist cutoff. | Reuse an existing view if it can preserve the count’s source records and time bounds. |
| [FirewallAssistSnapshot](https://github.com/celzero/rethink-app/blob/56a8d28a393ab9aaac76433d9b4cecad248631be/app/src/main/java/com/celzero/bravedns/data/FirewallAssistSnapshot.kt#L39-L42) and [snapshot loader](https://github.com/celzero/rethink-app/blob/56a8d28a393ab9aaac76433d9b4cecad248631be/app/src/main/java/com/celzero/bravedns/data/FirewallAssistSnapshot.kt#L571-L605) | Applies a 15-minute cutoff to both sources. Active temporary allowances affect which UIDs appear. Display caps apply to the summary. | Pass the summary window into the list. Keep exception handling and summary limits intact. Avoid truncating an individual app’s records to the summary cap. |
| [Connection queries](https://github.com/celzero/rethink-app/blob/56a8d28a393ab9aaac76433d9b4cecad248631be/app/src/main/java/com/celzero/bravedns/database/ConnectionTrackerDAO.kt#L568-L571) and [DNS queries](https://github.com/celzero/rethink-app/blob/56a8d28a393ab9aaac76433d9b4cecad248631be/app/src/main/java/com/celzero/bravedns/database/DnsLogDAO.kt#L126-L129) | Count blocked rows by UID using a strict lower bound. | A detail query must select the same population. Treat a DNS row and a connection as two records even when their host matches. |
| [Connection adapter](https://github.com/celzero/rethink-app/blob/56a8d28a393ab9aaac76433d9b4cecad248631be/app/src/main/java/com/celzero/bravedns/adapter/ConnectionTrackerAdapter.kt#L133-L153) and [DNS adapter](https://github.com/celzero/rethink-app/blob/56a8d28a393ab9aaac76433d9b4cecad248631be/app/src/main/java/com/celzero/bravedns/adapter/DnsLogAdapter.kt#L123-L136) | Each log opens its own sheet using the selected record. | Route by record type. Reuse the [connection rule explanation](https://github.com/celzero/rethink-app/blob/56a8d28a393ab9aaac76433d9b4cecad248631be/app/src/main/java/com/celzero/bravedns/ui/bottomsheet/ConnTrackerBottomSheet.kt#L399-L426) and [DNS reason and list details](https://github.com/celzero/rethink-app/blob/56a8d28a393ab9aaac76433d9b4cecad248631be/app/src/main/java/com/celzero/bravedns/ui/bottomsheet/DnsBlocklistBottomSheet.kt#L574-L635). |

## Proposed data contract

- **Scope.** Carry the selected UID, blocked decision, original cutoff and snapshot time. Use the same time bounds for counts and rows. The cited summary queries have a lower bound only. A fixed upper bound would require coordinating both queries. Alternatively, refresh count and rows together and indicate when they change.
- **Identity.** Track source plus row ID within the current log store. [ConnectionTracker](https://github.com/celzero/rethink-app/blob/56a8d28a393ab9aaac76433d9b4cecad248631be/app/src/main/java/com/celzero/bravedns/database/ConnectionTracker.kt#L37-L51) and [DnsLog](https://github.com/celzero/rethink-app/blob/56a8d28a393ab9aaac76433d9b4cecad248631be/app/src/main/java/com/celzero/bravedns/database/DnsLog.kt#L47-L81) have separate keys. Do not match on hostname alone. Preserve shared UID labels, and never assign an unknown DNS UID to a guessed package.
- **Attribution.** Show the recorded decision and available reason fields, including upstream or list evidence where available. A rule category does not establish a durable link to one editable rule. Label any live setting separately. If a rule changes, keep the original reason. If the link disappears, explain why settings cannot be opened. If no reason was recorded, say so.
- **Privacy and retention.** Respect logging preferences. Never enable logging to populate this view. Distinguish disabled logging, partial history, an expired record and a valid empty result. Revalidate a selected record after a clear or restore. Refresh on mismatch.
- **Cost.** Fetch details on demand, newest first, with deterministic ties by source and row ID. Check query plans and scrolling on a large history before committing to an index or migration. Avoid loading every log on Home.

## Where the web demo differs

| Web demonstration | Android scope proposed here |
| --- | --- |
| One hour by default, with four selectable ranges | Existing 15-minute Firewall Assist period |
| App row opens requests and exposes settings inside | Keep app details on row tap. Trial a separate accessible action. |
| Fictional app IDs and host-only grouping | Preserve Android UID semantics and [domain plus target UID grouping](https://github.com/celzero/rethink-app/blob/56a8d28a393ab9aaac76433d9b4cecad248631be/app/src/main/java/com/celzero/bravedns/data/FirewallAssistSnapshot.kt#L170-L177). Domain changes are outside this proposal. |
| Simulated temporary allow and block, persistent domain controls | Leave native permissions, rule precedence, expiry and enforcement unchanged. |

## Suggested device checks

1. At snapshot time T, seed two blocked connections and one blocked DNS record for one UID, all newer than T minus 15 minutes. Include identical numeric IDs across the two stores. Add an allowed event, another UID and a block exactly at the cutoff. Expect three records, each opening the correct sheet.
2. Receive another block while viewing details. Verify count and list remain consistent under the chosen refresh policy. Change a rule, delete a record and clear history in separate trials. Never attribute an old decision to a replacement rule.
3. Check shared and unknown UIDs, disabled logging and an active temporary allowance. Confirm the existing actions still work. Exercise system Back, rotation, TalkBack and enlarged text. A request tap must never trigger Allow.
