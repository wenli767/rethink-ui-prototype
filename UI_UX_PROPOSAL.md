# From a blocked app to the requests behind its count

**Would a “View requests” action beside each blocked app in Firewall Assist be useful?** It would open the DNS and connection records counted for that app in the same 15-minute window. Tapping the row would still open app details. Allow and Revoke would keep their current behavior.

Rethink already explains individual blocks. The proposed change connects a count to those explanations. For example, someone investigating Maps could check whether a specific request was blocked by a mobile data policy before deciding whether to change anything.

![Current and proposed paths for investigating a Maps block](proposal/captures/firewall-assist-paths.svg)

## What changes for the user

| Task | Android source today | Proposed addition |
| --- | --- | --- |
| Start on Home | Open Firewall Assist to see recently blocked apps. | Keep that entry and its current window. |
| Investigate Maps | Tapping Maps opens app details by UID. Blocked domain and IP views are available there. The row does not pass its time window. | Choose **View requests** to see the blocked records behind this count, newest first. |
| Explain one block | DNS and connection log entries already open their own detail sheets. | Open the existing sheet for the selected record, then return to the same list position. |

[Android source comparison and data constraints](proposal/NATIVE_COMPATIBILITY.md) · [Related user report #2079](https://github.com/celzero/rethink-app/issues/2079) describes an unexplained block. Its cause and relevance to this route are unconfirmed.

## Try the investigation

[Open the interactive web demo](https://wenli767.github.io/rethink-ui-prototype/) in a fresh session. The demo explores a larger Home redesign and uses a grouped row for this action. The proposed Android change fits inside the existing Firewall Assist sheet.

1. Select **1w → Maps**. The sample shows **41 blocked requests** and discloses that history covers less than a week.
2. Open the first **host1.example** connection. The recorded reason is **mobile policy**. Current settings show the Maps mobile block.
3. Choose **Review current settings**, enable **Mobile data**, then go Back. The connection remains blocked in history. The removed setting is marked unavailable. The demo changes fictional data only.

## Smallest useful Android test

With logging enabled, seed two blocked connections and one blocked DNS record for the same UID inside 15 minutes. Include an allowed request, another UID and a block exactly at the cutoff. The count and list should both show **three**. Each record should open its own explanation. Back should restore the list, then Firewall Assist. If history has been cleared, explain the gap and offer refresh.

The first change needs no new rule editor, temporary exception, graph or navigation redesign. A separate action costs space on a dense row. If that proves awkward at large text sizes, an action in app details could carry the same time window.

[Wider prototype and historical comparisons](proposal/INTERACTION_SPEC.md) · [Web regression checks](tests/fidelity.cjs)

The Android comparison is based on source inspection. Device behavior, performance and usability gains remain unverified.
