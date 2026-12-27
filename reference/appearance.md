# Visual baseline

Use the [device captures](captures/README.md) first for visible styling. Match the near-black canvas, charcoal cards, blue active controls and pink blocked series on Home. Preserve the letter-spaced RETHINK heading and the open area on stopped Home. Ignore privacy masks. Use source values below for details outside the captures.

Read paths relative to android/app/src/main/java/com/celzero/bravedns/ui/ unless otherwise stated. Files end in .kt.txt or .xml.txt. For initial rendering, use a viewport around 390 CSS pixels wide, not a centered illustration of a phone. Let the preview itself define the available size. Do not add branding, a hero banner, desktop sidebar, or a visible demo toolbar.

## Resolve styling in this order

1. Read compose/RethinkTheme, compose/home/HomeTextContract and the individual composable. In android/app/src/main/res/values/ follow styles.xml, colors.xml, dimens.xml, text_appearance_overrides.xml and original_*_styles.xml. Include values-w600dp, values-v27 and values-v31 overrides when applicable. Resolve attributes to actual colors. Theme and state changes must update the same tokens.
2. Start with one logical CSS px per dp and scale sp independently. Use a local Roboto or system sans-serif fallback. Match weight, spacing, case, text alignment, wrapping and truncation. Do not shrink the whole page to fit. Record font, dynamic color, native animation and inset discrepancies separately from layout errors.
3. Resolve R.drawable names to local drawable resources. For vectors preserve viewport, pathData, strokes, transforms, fill rules, alpha, state tints and clipping. Use corresponding bitmaps at their intended density. Do not replace named assets with emoji, generated artwork or screenshots.
4. Use English strings.xml, including plurals and placeholders. Use the original charts as live SVG or canvas views of fixture records. Recompute after filtering. Do not add decorative statistics.

| Source fallback for dark theme | Color |
|---|---|
| Background and solid navigation | #16181C |
| Card and variant | #1F2227 and #292D34 |
| Primary and secondary text | #ECEFF4 and #A8B0BC |
| Accent, error, warning | #42C8DA, #F57D92, #E0AD46 |

The dp/sp values in the following sections are **reference guidance**, not pixel-level acceptance tolerances. Use them to understand the original proportions and hierarchy, then make practical adjustments for the Studio preview. A small measurement difference is acceptable when the overall screen looks substantially like the Android reference.

## Home

Read compose/chrome/HomeChromeLayout and HomeChrome, compose/home/HomeContent, HomeCardSpacing, HomePresentation and HomeDialogs. The navigation bar reserves its space and keeps labels visible under 24 dp icons. Copy its indicator and text styles. Scrolling content ends above the action row. Use safe insets once.

| Element | Match |
|---|---|
| Protection row | Top 16 dp, sides 26 dp, minimum height 40 dp, gap 8 dp. Uptime on right, up to 120 dp wide. |
| Under 600 dp | DNS and Assist at 62/38. Equal Rules and Proxy columns in a row at least 120 dp tall. Logs and Apps full width below. |
| From 600 dp | Top DNS / Assist / Rules at 38/20/42 percent. Second row 12 dp below. Logs takes 58 percent at left, Proxy and Apps stack at right with a 12 dp gap. |
| Cards | Respect HomeCardSpacing compatibility insets and shadow. Default radius 18 dp, DNS 24 dp. DNS text inset 24 dp horizontally and 12 vertically. Rules height 84 dp compact, 80 wide. |
| Logs | Min pager height 190 dp compact, 168 wide. Preserve heatmap, time axis, toggles, histogram, traffic view and transient dots. Use full/res/layout/view_home_logs_traffic.xml.txt under android/app/src/. |
| Apps | Allowed/total and Apps label beside a two by two metric grid. Blocked and isolated above bypassed and excluded. |
| Actions | Max width 720 dp, side and bottom padding 20 dp, gap 12 dp. Pause, central button, down arrow. Central height at least 56 dp and radius 28 dp. Running STOP is surface filled with a 1 dp outline. Stopped START uses accent fill and animated border. Respect reduced motion. |

## Configure

Read compose/settings/SettingsMenus and SettingsComponents, then fragment/ConfigureFragment. Release heading RETHINK uses small caps, 24 sp medium, 6 sp tracking, 55% opacity, 20 dp side/top inset. Subtitle 11 sp, 45%, 2 dp below. Accent group labels start at 56 dp with 16 dp above and 8 below. One rounded group surface per category. Each row uses 16 dp padding, 24 dp leading icon, 16 dp gap to the text, 2 dp between title and description and a 24 dp trailing chevron. Resolve descriptions verbatim from strings.xml. See screens.md for order and gating.

## Comparison and acceptance

The target is **strong visual similarity**, not pixel-perfect duplication. A screen should read immediately as the same Rethink screen: preserve its overall composition, hierarchy, card order, proportions, density, dominant colors, typography scale, icons and navigation. Use the source dimensions and styles as guidance, not as a reason to chase tiny differences.

Prioritize high-impact mismatches: missing or invented elements, wrong screen structure, misplaced controls, materially incorrect proportions, color balance, typography scale or spacing that changes the overall impression. Accept minor dp differences, antialiasing, font-rendering differences and small icon variations when the screen is otherwise convincingly similar. Do not block progress on cosmetic micro-adjustments.

At compact width and on either side of 600 dp, check clipping, scroll clearance, card order, text hierarchy, empty states and enabled states. Check source geometry separately from visual similarity. A source-only review is not a rendered visual check. A before-and-after presentation is not required; use the reference and preview to guide corrections and record only material gaps.
