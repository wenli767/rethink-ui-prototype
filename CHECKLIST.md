# Rethink UI · current handoff

**Next — Reviewer (GPT-6).** Check the fresh Actions captures for the 18 pending screens against the restored Android references. Use the full-screen Home card route for the dashboard image and verify the RPN tab separately.

**RPN navigation fix after screenshots-v4 (`6afc4c4d`).** Android's HomeScreenActivity keeps the bottom bar on root destinations. HomeScreenFragment opens a separate FragmentHostActivity for RPN-only cards. The prototype now preserves that distinction. Reloading an RPN session returns Home with the saved simulation intact, including sessions saved by v4. Other root tabs keep their previous reload behavior.

## Visual outcomes

**Substantially similar in the visible overlap (7):** `configure`, `dns`, `dns-blocklists`, `home-mode`, `home-paused`, `home-stopped`, `proxy`.

**Pending review (18):** `about`, `anti-censorship`, `apps`, `blocked-apps`, `blocked-domains`, `firewall`, `firewall-universal`, `home-allowed`, `home-allowed-alt`, `home-blocked`, `home-interval`, `logs-network`, `network`, `rpn-account`, `rpn-dashboard`, `rpn-location`, `rpn-purchase`, `settings`.

**Incomplete evidence (1):** `stats`. The visible top sections are broadly similar, but the 780px render does not cover the lower ranking sections visible in the long Android capture. Do not mark the full Stats screen verified from this pair.

## Pending review details

1. **Home — `home-allowed`, `home-allowed-alt`, `home-blocked`:** Restored dual 2-column counters (`ALLOWED` and `BLOCKED`) side-by-side on the log card, dimming the unselected column while keeping chart and dot matrix intact. Replaced letter initials in the blocked-app assist card with overlapping 22px app icon badges (`AppIconBadge`) and overflow counter (`+N Blocked`).
2. **Home interval — `home-interval`:** Aligned date range header, replaced boxed dual-count cards with unboxed flat connection rows displaying squircle app icons, connection counts (`{count} connections`), and a single status-colored total count per row.
3. **Apps and blocked lists — `apps`, `blocked-apps`, `blocked-domains`:** Replaced letter avatars with 40px squircle app icons. Restored Line 1: app name, Line 2: italic rule label, Line 3: upload/download formatted byte counts with red indicators. Resized per-network toggle buttons to 48px rounded-12 controls. In Firewall Assist sheet, restored `{N} apps · {N} domains` subtitle, rounded pill toggles, and rich rows with app badges, blocked counts, reason tags, and timestamps.
4. **Network logs — `logs-network`:** Restored Android 3-column layout: left red blocked border indicator, 34px squircle app icons, middle column with app name, IP, host, and transfer bytes with red triangles, and right column with TCP/UDP protocol, SVG country flag badges, timestamp, and status indicator dot. Added sticky floating `Today` chip at top.
5. **Shared settings rows — `anti-censorship`, `firewall`, `firewall-universal`, `network`, `settings`:** Calibrated text scale, padding, and row spacing to match Android wrapping. In Anti-censorship, adjusted vertical padding so `STRATEGY` terminates near the 780px viewport boundary without exposing unused options below. In Universal Firewall, updated rule icons (`ic_foreground`, `ic_unknown_app`, `ic_prevent_dns_leaks`), wrapped the UDP rule to two lines, and ensured all 7 rules fit cleanly. In Network, restored `ic_backup_restore` reset icon and spacing before `Traffic Scope`. In Settings, adjusted shared `SettingsRow` padding so `Logs` is at the bottom fold.
6. **RPN — `rpn-dashboard`, `rpn-location`, `rpn-account`, `rpn-purchase`:** The RPN tab keeps navigation for both valid and expired subscriptions. The full-screen dashboard and its details use the existing Back gesture. Restored active server flag + uptime in hero card, 4 neutral dark outlined shortcut tiles (`ic_hop`, `ic_bypass`, `ic_statistics`, `ic_laptop`), 2-column server cards with tilted flag watermark, RPN location detail banner + 10 Gbps badge + Exit IP card + dolphin footer, RPN plan card with `Standard.tier`, top-right status pill, `Purchased Dec 26, 2026`, and dolphin slogans (`Hop. Skip. Swim.` on Account, `Leave only ripples.` on Purchase).
7. **About — `about`:** Removed the extra "Start guided tour" card absent from the Android reference, while preserving Contributors and Translate under App.

## Interaction checks

Local Chromium touch checks at 390 × 780 and 1024 × 640 passed for tab selection, Home card entry, Location, Account, Purchase, left-edge Back, active and expired subscriptions, the unsubscribed offer, alpha gating and refresh. The capture test checks legacy RPN storage recovery and distinguishes the two entry paths. The local interaction suite passed after correcting stale selectors for the malware fixture, Orbot and RPN Stats, and testing keyboard refusal on disabled lockdown options. AI Studio itself remains untested.

[Handoff rules](AGENTS.md) · [Verification guide](verification/README.md) · [Earlier reviews](https://github.com/wenli767/rethink-ui-prototype/blob/bf41b1c255ec9c1a6228b647377dc57ce4b67fc0/CHECKLIST.md)

