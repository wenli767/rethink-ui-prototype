# Rethink Android UI/UX redesign proposal

## The problem

Rethink offers powerful features, but its Home screen lacks a clear visual hierarchy. Protection status, service configurations, traffic statistics and activity summaries compete for attention, making it difficult to quickly understand what is happening or where to go when something goes wrong.

Navigation is also inconsistent. Many screens lack a visible Back button, requiring users to rely on Android's system navigation. Returning to a primary destination can also be unpredictable, as I experienced when tapping RPN repeatedly opened its settings instead of the dashboard.

The goal of this redesign is to make Rethink easier to understand, navigate and troubleshoot without sacrificing its functionality or advanced configuration options.

The [RPN report](https://github.com/celzero/rethink-app/issues/3381) and the Wi-Fi editor issue (Add and Save were not visible in my session) still need device verification.

[Try the prototype](https://wenli767.github.io/rethink-ui-prototype/) · [Jump to the RPN walkthrough](#try-the-prototype)

<a name="summary-of-design-changes"></a>

## Proposed improvements

| Area | Change in the web prototype | Intended benefit |
| --- | --- | --- |
| Navigation | Keep five tabs visible on ordinary pages. Every tab tap opens its root; Back returns within child tasks. | Make destinations predictable without losing committed settings. |
| Menus and editors | Give [12 longer workflows](proposal/INTERACTION_SPEC.md#screen-roles) full pages. Reserve sheets for short choices and dialogs for decisions. | Keep actions reachable and protect drafts. |
| RPN and Wi-Fi | Open the dashboard or eligibility offer on every RPN tab tap. Separate adding a network from saving the list. | Know where a tap leads and what has been saved. |
| Home | Show protection and uptime above DNS, apps, rules and routing health; fit the graph on the normal handset viewport and scroll activity rows independently. | Spot a failing route and inspect activity without losing the controls. |
| Activity | Filter allowed or blocked activity by app, domain, connection or DNS query. Switch between list and graph across four time ranges. | Compare trends and recent events without losing the interval. |
| Troubleshooting | Separate recorded reasons from current settings. Confirm temporary app-wide actions and show expiry and undo. | Understand a block before changing access. |
| Visual consistency | Use [shared Roboto styles](proposal/INTERACTION_SPEC.md#visual-and-touch-reference), spacing and selection cues across three themes. | Recognize the same controls across screens. |
| Accessibility | Enlarge touch targets and offer buttons and keyboard controls alongside gestures. | Complete tasks without precise swipes. |

<a name="home-before-and-after"></a>

## Before and after

| Earlier Home · Android recreation | Proposed Home · layout study |
| --- | --- |
| ![Separate blocked-app icons, dot grid and policy summary](https://raw.githubusercontent.com/wenli767/rethink-ui-prototype/1899659b0abc837eb0c835b6fe16cdf752ce99f8/verification/captures/home-blocked.png) | ![Paired status cards above a filterable list of recent blocks](proposal/captures/proposed-home-matched-recreation.png) |

**Read from top to bottom.** The header combines protection and uptime. The **Apps allowed** card shows configured permissions. The list shows recent decisions. An app can have network access and still have a lookup blocked. Starting with a list gives up the immediate trend overview, so the graph remains one tap away.

Both web captures show RPN active at 390 × 780. The time windows differ and the right image predates the latest spacing refinements. [Original Android screen](reference/captures/home-blocked.webp) · [Graph comparison](proposal/INTERACTION_SPEC.md#home--dot-grid-versus-listline-graph)

<details>
<summary>Compare navigation and editing</summary>

| Earlier experience | Proposed interaction |
| --- | --- |
| RPN opened settings in my Android session. | Every RPN tab tap opens the dashboard (or eligibility offer), even after visiting a location; Back inside a task follows the child path. |
| I couldn’t reach the Wi-Fi actions. | Add places a network in a visible draft. Save commits the list. Back protects unsaved work. |
| Switching tabs in the earlier web build cleared the previous route. | Every Configure tab tap opens Configure's root; editing safeguards ask before discarding unsaved child changes. |

[Navigation map and editor flows](proposal/INTERACTION_SPEC.md#information-architecture--application-flow-tree)

</details>

<a name="three-tasks-to-try"></a>

## Try the prototype

[Open the demo](https://wenli767.github.io/rethink-ui-prototype/). A fresh session shows a simulated subscription offer under RPN. **On Home, hold the uptime for one second** or press **Alt+D** to choose a scenario. Repeat this from Home to change scenarios. All data is fictional.

1. **RPN and Wi-Fi.** Choose **capturedHome → RPN → Mexico**. Switch to Home, then tap RPN: the RPN dashboard should open, not the parked Mexico child. Open Mexico again, enable **Wi-Fi only**, then choose **Edit SSIDs → Add SSID**. Enter **Lab**, tap **Add SSID**, then **Save**. Reopen Mexico and check for Lab.
2. **Service health.** From Home, choose **failingTunnel**. Can you identify the failing WireGuard route while the header still says protected?
3. **Investigate a block.** Choose **running → 1w → Maps**. Open the first **host1.example** connection. Tap **Review current settings**, enable mobile data and go Back. The earlier block should still say **mobile policy**. Its removed setting should no longer be linked.

<a name="how-to-evaluate-the-design"></a>

## Implementation and feedback

I’d start by reproducing the RPN and Wi-Fi reports on Android. Then test consistent screen navigation before changing Home. Evaluate the activity list and graph separately so improvements can be adopted independently.

Compare equivalent tasks with new and experienced users. Check that a returning RPN user lands on the dashboard and can open a previously configured network without help. Record wrong turns, lost work and whether people can explain a block correctly. Repeat with larger text, TalkBack and the keyboard open. Usability gains remain unmeasured.

[Android implementation notes](proposal/NATIVE_COMPATIBILITY.md) · [Evaluation plan](proposal/INTERACTION_SPEC.md#evaluation-plan--hypotheses-measures-and-acceptance)

**The current prototype makes each tab open its root, as requested by the owner. In usability testing, would that behavior match users’ expectations? Which parts of Home should stay immediately visible?**
