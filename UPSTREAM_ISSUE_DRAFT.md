# Firewall Assist — view the requests behind a blocked app count

Would you be interested in a **View requests** action for each blocked app in Firewall Assist?

Rethink already shows why individual connections and DNS queries were blocked. Today the blocked app row opens app details by UID. I’d like to keep that shortcut and add a way to see the records counted in the same 15-minute window, then open the existing DNS or connection details.

For example, if Maps shows three blocks, the list should contain those three records. Back should return to the same position. If logs were cleared, the list should explain what changed.

[Illustrated proposal](https://github.com/wenli767/rethink-ui-prototype/blob/main/UI_UX_PROPOSAL.md) · [Android code and data considerations](https://github.com/wenli767/rethink-ui-prototype/blob/main/proposal/NATIVE_COMPATIBILITY.md) · [Interactive demo](https://wenli767.github.io/rethink-ui-prototype/)

The demo uses fictional data and a broader Home layout. The proposed Android change only adds a path to existing logs. It keeps Allow, Revoke and logging preferences unchanged.

Would you prefer the action on the Firewall Assist row or inside app details with the original time window preserved?
