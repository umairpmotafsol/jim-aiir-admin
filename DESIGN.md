---
name: AIIR Admin
description: The back office for the AIIR marketplace, kept as a dated daybook in the storefront's olive world.
colors:
  primary: "#5b6f39"
  brand-50: "#f4f6ee"
  brand-100: "#e7ecdc"
  brand-200: "#d0dabb"
  brand-300: "#b1c18f"
  brand-400: "#91a668"
  brand-500: "#748b4b"
  brand-700: "#4a5a2f"
  brand-800: "#3d4a28"
  brand-900: "#323d23"
  brand-950: "#1b2112"
  accent-50: "#fff7ed"
  accent-100: "#ffedd5"
  accent-300: "#fdba74"
  accent-400: "#fb923c"
  accent-500: "#f97316"
  accent-700: "#c2410c"
  on-accent: "#1c2116"
  surface: "#f6f7f1"
  card: "#ffffff"
  line: "#e3e7da"
  ink: "#1c2116"
  link: "#4a5a2f"
  slate-50: "#f7f8f4"
  slate-100: "#eff1ea"
  slate-200: "#e0e4d7"
  slate-300: "#c6ccb9"
  slate-400: "#979f8a"
  slate-500: "#6f7764"
  slate-600: "#575e4d"
  slate-700: "#43493b"
  slate-800: "#2e3328"
  night: "#2f3a22"
  night-hover: "#3a4729"
  night-active: "#4a5a2f"
  night-line: "#3f4c2e"
  night-ink: "#eef1e7"
  night-muted: "#b7c2a2"
  night-label: "#a3b77c"
  selected: "#2f3a22"
  selected-ink: "#eef1e7"
  selected-muted: "#b7c2a2"
  chart-bar: "#7f955a"
  chart-now: "#323d23"
  danger: "#dc2626"
  danger-hover: "#b91c1c"
  success-bg: "oklch(97.9% 0.021 166.113)"
  success-ink: "oklch(43.2% 0.095 166.913)"
  success-dot: "oklch(69.6% 0.17 162.48)"
  warning-bg: "oklch(98.7% 0.022 95.277)"
  warning-ink: "oklch(47.3% 0.137 46.201)"
  warning-dot: "oklch(76.9% 0.188 70.08)"
  danger-bg: "oklch(97.1% 0.013 17.38)"
  danger-ink: "oklch(50.5% 0.213 27.518)"
  danger-dot: "oklch(63.7% 0.237 25.331)"
  info-bg: "oklch(97.7% 0.013 236.62)"
  info-ink: "oklch(44.3% 0.11 240.79)"
  info-dot: "oklch(68.5% 0.169 237.323)"
typography:
  display:
    fontFamily: "Plus Jakarta Sans, Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: "36px"
    letterSpacing: "-0.025em"
  figure:
    fontFamily: "Plus Jakarta Sans, Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "26px"
    fontWeight: 700
    lineHeight: "32px"
    letterSpacing: "-0.025em"
    fontFeature: "\"tnum\""
  headline:
    fontFamily: "Plus Jakarta Sans, Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 700
    lineHeight: "28px"
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Plus Jakarta Sans, Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 700
    lineHeight: 1.5
    letterSpacing: "-0.025em"
  day-label:
    fontFamily: "Plus Jakarta Sans, Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 700
    lineHeight: 1.5
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "24px"
    fontFeature: "\"cv11\", \"ss01\""
  body-sm:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: "20px"
    fontFeature: "\"cv11\", \"ss01\""
  label:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.5
    fontFeature: "\"cv11\", \"ss01\""
  caption:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: "16px"
    fontFeature: "\"cv11\", \"ss01\""
  nav-group:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: "0.08em"
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  xl: "12px"
  2xl: "16px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  2xl: "24px"
  3xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#ffffff"
    rounded: "{rounded.lg}"
    padding: "0 16px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.brand-700}"
  button-primary-active:
    backgroundColor: "{colors.brand-800}"
  button-secondary:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "0 16px"
    height: "40px"
  button-secondary-hover:
    backgroundColor: "{colors.slate-50}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.slate-700}"
    rounded: "{rounded.lg}"
    padding: "0 16px"
    height: "40px"
  button-ghost-hover:
    backgroundColor: "{colors.slate-100}"
    textColor: "{colors.ink}"
  button-danger:
    backgroundColor: "{colors.danger}"
    textColor: "#ffffff"
    rounded: "{rounded.lg}"
    padding: "0 16px"
    height: "40px"
  button-danger-hover:
    backgroundColor: "{colors.danger-hover}"
  button-sm:
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "0 12px"
    height: "32px"
  input:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "0 12px"
    height: "40px"
  card:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.xl}"
  card-header:
    typography: "{typography.title}"
    padding: "14px 20px"
  sidebar:
    backgroundColor: "{colors.night}"
    width: "248px"
  nav-item:
    backgroundColor: "transparent"
    textColor: "{colors.night-muted}"
    rounded: "{rounded.lg}"
    padding: "0 12px"
    height: "36px"
  nav-item-hover:
    backgroundColor: "{colors.night-hover}"
    textColor: "{colors.night-ink}"
  nav-item-active:
    backgroundColor: "{colors.night-active}"
    textColor: "#ffffff"
  nav-group-label:
    textColor: "{colors.night-label}"
    typography: "{typography.nav-group}"
  count-badge:
    backgroundColor: "{colors.accent-500}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.full}"
    padding: "0 6px"
    height: "20px"
  status-badge:
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
  status-badge-success:
    backgroundColor: "{colors.success-bg}"
    textColor: "{colors.success-ink}"
  status-badge-warning:
    backgroundColor: "{colors.warning-bg}"
    textColor: "{colors.warning-ink}"
  status-badge-danger:
    backgroundColor: "{colors.danger-bg}"
    textColor: "{colors.danger-ink}"
  status-badge-info:
    backgroundColor: "{colors.info-bg}"
    textColor: "{colors.info-ink}"
  status-badge-neutral:
    backgroundColor: "{colors.slate-100}"
    textColor: "{colors.slate-700}"
  status-badge-brand:
    backgroundColor: "{colors.brand-100}"
    textColor: "{colors.brand-800}"
  filter-tab:
    backgroundColor: "transparent"
    textColor: "{colors.slate-600}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "0 12px"
    height: "32px"
  filter-tab-selected:
    backgroundColor: "{colors.selected}"
    textColor: "{colors.selected-ink}"
  daybook-marker-open:
    backgroundColor: "{colors.accent-100}"
    textColor: "{colors.accent-700}"
    rounded: "{rounded.lg}"
    size: "32px"
  daybook-marker-done:
    backgroundColor: "{colors.brand-100}"
    textColor: "{colors.brand-700}"
    rounded: "{rounded.lg}"
    size: "32px"
  figure-cell:
    backgroundColor: "{colors.card}"
    typography: "{typography.figure}"
    padding: "16px 20px"
  dialog:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.2xl}"
  toast:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.xl}"
    padding: "14px"
    width: "384px"
---

# Design System: AIIR Admin

## Overview

**Creative North Star: "The Olive Daybook"**

The AIIR admin is a working ledger kept by one operator. Its home screen is a dated record of what happened on the marketplace, newest first, and anything waiting on the operator carries its decision on the same line. The panel lives in the storefront's olive world, so the back office and the shop read as one brand: a dark olive sidebar, a warm sage-grey ground, white cards drawn with a single sage hairline, and one orange that means "this is waiting on you".

Density is desktop-first and calm. Figures are set in Plus Jakarta Sans with tabular numerals, everything you operate is set in Inter, and status is always spoken in one vocabulary of pill badges. Depth is almost flat: cards sit on the ground with a whisper of shadow, and only things in the top layer (dialogs, toasts, menus, the drawer, chart tooltips) lift. Motion is short, eased out, and disappears under reduced motion.

The home screen rejects the category default of a KPI card grid over a generic chart wall. The key figures share one hairline-divided strip, and the daybook is the main column.

**Key Characteristics:**
- Dark olive sidebar in both themes, with sage group labels and orange queue counts.
- Warm surface ground with white, 12px-radius cards and 1px sage hairlines.
- Plus Jakarta Sans for headings and figures; Inter for every control and line of UI text.
- Tabular numerals on every figure, time, count and price.
- One status vocabulary (six tones) rendered as pill badges everywhere.
- Orange is reserved for what is waiting on the operator.
- Light and dark themes through `data-theme` on `<html>`, with every surface token overridden for dark.

## Colors

An olive-and-sage palette on warm neutrals, with a single orange reserved for attention.

### Primary
- **Field Olive** (`primary`): primary buttons, switches that are on, checkbox and caret accent, toast info icon, and the day headings in the daybook. In dark it lifts to a pale olive (#a5bc74), and dark primary buttons use brand-500 with brand-950 text.
- **Olive Scale** (`brand-50` to `brand-950`): the tonal family behind primary. brand-100 fills the settled daybook marker and the brand badge; brand-200 draws the hairline beside each day heading; brand-300 tints the active sidebar icon; brand-400 is the logo tile; brand-500 is the focus outline and focused input border; brand-700 and brand-800 are the primary hover and pressed states.
- **Deep Moss Link** (`link`): inline text links such as "View all" and "See all". In dark it becomes a pale moss (#bcd08f).

### Secondary
- **Signal Orange** (`accent-500`): the count badges in the sidebar, the unread dot on messages, and the review stars carried over from the storefront. Its text partner is Peat Ink (`on-accent`), never white.
- **Orange Washes** (`accent-50`, `accent-100`, `accent-300`, `accent-400`, `accent-700`): the open-entry marker in the daybook (accent-100 fill, accent-700 icon), the "Waiting on you" figure when nonzero (accent-700), the pending count in filter tabs, pending banners (accent-50 fill, accent-300 border) and the hover border on queue chips (accent-400).

### Neutral
- **Warm Sage Ground** (`surface`): the page ground behind every card, dialog footers, and the quick-search field. Dark: #161a11.
- **Card White** (`card`): cards, table panels, inputs, dialogs, toasts, menus, figure cells. Dark: #1b1f16.
- **Hairline Sage** (`line`): every 1px border, row divider, header rule, and the gaps between key-figure cells. Dark: #2e3527.
- **Peat Ink** (`ink`): headings, figures and primary text. Dark: #eef1e7.
- **Olive-Grey Scale** (`slate-50` to `slate-800`): warm, olive-tinted greys. slate-500 and slate-600 carry secondary text, slate-700 and slate-800 body copy and labels, slate-100 hover fills and skeletons, slate-300 hover borders and scrollbars. The whole scale inverts in dark, so `slate-700` stays "strong secondary text" in both themes.

### Shell
- **Night Olive** (`night`): the sidebar and mobile drawer. It stays dark in both themes (#1d2316 in dark), with its own hover, active and divider steps (`night-hover`, `night-active`, `night-line`).
- **Night Ink and Night Muted** (`night-ink`, `night-muted`): sidebar text at rest and on hover.
- **Sage Label** (`night-label`): the uppercase group labels (Sales, Catalogue, Marketplace, Community, Content).

### Selected
- **Selected** (`selected`, `selected-ink`, `selected-muted`): the selected filter tab and the selected range segment. Dark olive with pale text on the light ground; in dark it inverts to pale sage (#d0dabb) with near-black text (#1b1f16) and an olive count (#4a5a2f).

### Chart
- **Lichen Column** (`chart-bar`): earlier days in the trend columns, and every bar in the status breakdown meters. Dark: #6f8450.
- **Today Olive** (`chart-now`): today's column. Dark: #d0dabb.

### Status
- **Success, Warning, Danger, Info** (`success-*`, `warning-*`, `danger-*`, `info-*`): the badge fill, badge text and dot of each tone. They are Tailwind's emerald, amber, red and sky, with dark overrides defined in the stylesheet (for example, the success fill becomes #0e2a20 with #a7f3d0 text). Neutral uses slate-100 and slate-700; brand uses brand-100 and brand-800.
- **Danger** (`danger`, `danger-hover`): destructive buttons only.

### Named Rules
**The Orange Means Waiting Rule.** Signal Orange and its washes mark only what is waiting on the operator: queue counts, open daybook entries, the waiting figure, unread dots, pending banners. The review stars are the one inherited exception. Primary actions are olive, never orange.

**The One Vocabulary Rule.** Every status word maps to exactly one label and one of six tones (neutral, brand, success, warning, danger, info) in `src/lib/status.ts`, so "pending" looks the same on a store, a product and a review. A status is never colored ad hoc.

**The Lightness Not Hue Rule.** Charts use one olive hue and let lightness carry emphasis: the light step for earlier days, the dark step for today. Both steps were validated for colour-vision deficiency and for 3:1 against the card. An orange-against-olive pairing failed the protan check and was rejected.

**The Inverted Selection Rule.** Selected state is dark olive on the light ground and pale sage on the dark ground. Use the `selected` tokens, never the primary button color, for a selected tab or segment.

## Typography

**Display Font:** Plus Jakarta Sans (with Inter, then system sans)
**Body Font:** Inter (with ui-sans-serif, system-ui)

**Character:** Jakarta gives headings and figures a rounded, confident weight; Inter keeps dense tables and forms crisp. Body text turns on Inter's `cv11` and `ss01` alternates for a calmer, more open set.

### Hierarchy
- **Display** (700, 28px/36px from the sm breakpoint, 24px on phones, tight tracking): the one page title, for example "Today".
- **Figure** (700, 26px/32px, tabular): the numbers in the key-figures strip and the waiting count.
- **Headline** (700, 18px/28px): dialog titles.
- **Title** (700, 15px): card and section headers. The daybook header steps up to 16px.
- **Day Label** (Jakarta 700, 13px, primary color): the day headings inside the daybook (Today, Yesterday, a date).
- **Body** (400, 14px/24px): descriptions, table cells and daybook lines. Long text is capped at 70 to 75ch.
- **Body Small** (400, 13px): secondary lines, hints, quotes, times and pagination.
- **Label** (600, 13px): field labels, figure labels, small buttons and filter tabs. Default buttons use 600 at 14px.
- **Caption** (600, 12px): badge text and detail-list terms.
- **Nav Group** (600, 11px, 0.08em tracking, uppercase): the sidebar group labels only.

### Named Rules
**The Jakarta for Figures Rule.** Headings (h1 to h4) and figures are set in Plus Jakarta Sans; every control, label and line of UI text is set in Inter.

**The Tabular Numerals Rule.** Every number that can be compared (figures, prices, counts, times, pagination) uses tabular numerals: tables get them by default, and everything else gets the `num` utility.

## Layout

A fixed 248px sidebar on the left from the lg breakpoint (1024px), a sticky 64px top bar (card at 90% opacity with a background blur) holding quick search, the theme toggle and the account menu, and a main column capped at 1400px. Main padding is 16px on phones, 24px from sm (640px) and 32px from lg. Below lg the sidebar becomes a 280px drawer behind a 40% black scrim.

The spacing rhythm runs on a 4px base: 24px between page blocks, 20px inside cards horizontally, 12px to 16px between controls. Card headers are 14px by 20px with a hairline rule beneath; table cells are 12px by 16px, with 20px at the outer edges.

The home screen stacks a page header, the key-figures strip, then the daybook beside a 320px aside of status breakdowns (from xl, 1280px). On phones the order follows the operator's story: the waiting count first, then the daybook, then the figures. Daybook rows are a four-column grid (time 3.25rem, 2rem marker, text, actions) that drops the actions under the text on phones.

### Named Rules
**The Hairline Strip Rule.** The key figures are one card, not a grid of cards. Cells sit on the line color with a 1px gap, so the dividers are hairlines drawn by the ground showing through. Two columns from sm, four weighted columns (1fr 1fr 0.8fr 1.3fr) from xl.

## Elevation & Depth

Nearly flat, with tonal layering doing most of the work: white cards on a warm ground, separated by a 1px sage hairline. There are two shadows. The card shadow is a barely-there ambient rest state; the lift shadow is reserved for things in the top layer. Both are tinted with Peat Ink in light and pure black in dark. Controls carry tiny 1px press shadows, and inputs carry a faint inset.

### Shadow Vocabulary
- **Card** (`shadow-card`): every card at rest.
- **Lift** (`shadow-lift`): dialogs, toasts, the account menu, the mobile drawer, chart tooltips and the skip link.
- **Dialog backdrop**: a 45% Peat-tinted scrim with a 2px blur.

### Named Rules
**The Two Shadows Rule.** A surface is either at rest (card) or in the top layer (lift). No third elevation, and no shadow on hover.

## Shapes

Gently rounded and consistent by role. Controls, buttons, nav items, markers and thumbnails use 8px. Cards, toasts, menus, upload tiles and the empty-state icon tile use 12px. The dialog is the one 16px shape. Badges, count badges, queue chips, switches and meter bars are full pills. Small inner pieces step down: 6px for the range group and inline alt-text inputs, 5px for range segments, and 2px tops on chart columns. Borders are always 1px; upload drop zones are the one dashed border.

## Components

### Buttons
Compact, olive, and quietly tactile.
- **Shape:** gently rounded (8px), 40px tall by default, 32px small; square 32px for icon-only buttons with a required label.
- **Primary:** Field Olive with white text and a 1px press shadow; hover brand-700, pressed brand-800. In dark, brand-500 with brand-950 text.
- **Secondary (default):** Card White with a hairline border and Peat Ink text; hover darkens the border to slate-300 and fills slate-50.
- **Ghost:** no fill, slate-700 text, slate-100 on hover. Used for Reject beside a primary decision.
- **Danger / Danger-ghost:** solid red for confirmed destructive actions; red text on red-50 hover for Remove and Sign out.
- **States:** 150ms color transitions; a spinner replaces the icon while loading; disabled is 50% opacity.

### Badges
- **Status badge:** a full pill, 12px semibold text, 1px inset ring, and a 6px tone dot before the label. Always rendered from the status word, never hand-colored.
- **Count badge:** a 20px orange pill with Peat Ink bold 11px tabular text, hidden at zero and capped at "99+".
- **Queue chip:** a 24px surface-colored pill with a bold count, linking to the filtered list; its border turns orange on hover.

### Cards / Containers
- **Corner Style:** 12px.
- **Background:** Card White on the Warm Sage Ground.
- **Shadow Strategy:** the card shadow at rest (see Elevation & Depth).
- **Border:** 1px Hairline Sage.
- **Internal Padding:** 20px; headers 14px by 20px with a hairline rule. List panels stack toolbar, table and pagination inside one card.

### Inputs / Fields
- **Style:** Card White, 1px hairline border, 8px radius, 40px tall, faint inset shadow, slate-400 placeholder.
- **Focus:** the border turns brand-500 with a 3px brand-500 ring at 20%.
- **Error / Disabled:** red-500 border with a soft red ring and a 13px red message; disabled fills slate-50 with slate-500 text.
- **Labels:** 13px semibold above the control; "optional" in regular slate-500; hints in 13px slate-500.
- **Switch:** a 44px by 24px pill, primary when on and slate-300 when off, with a white knob eased by the expo curve.

### Navigation
- **Sidebar:** Night Olive in both themes, grouped under Sage Label uppercase headings. Items are 36px, 8px radius, 14px Inter in Night Muted with 17px icons at 80% opacity.
- **Hover:** night-hover fill, Night Ink text.
- **Active:** night-active fill, white semibold text, a brand-300 icon and a faint inset top highlight.
- **Queue counts:** an orange count badge at the end of each item that has a queue.
- **Mobile:** the same nav in a 280px drawer that slides in from the left.

### Filter Tabs and Segments
- **Filter tabs:** 32px, 8px radius, 13px semibold. At rest slate-600 with a slate-100 hover; selected uses the `selected` tokens with a small shadow. The optional count is tabular, orange when the "pending" tab has items.
- **Range segments:** 24px tabular segments (7d, 30d, 90d) inside a 6px-radius surface group; selected uses the `selected` tokens.

### Tables
Text is 14px with 12px by 16px cells (20px at the edges). The header is a 12px semibold row on a 70% slate-50 band. Rows are divided by 70% hairlines and tint slate-50 on hover. Tables keep a 720px minimum width and scroll horizontally inside their card.

### Dialogs and Toasts
- **Dialog:** a native `<dialog>`, 16px radius, hairline border, lift shadow. It has a header with a hairline rule, a scrolling body (max 70vh) and a footer on the surface color with actions right-aligned. Sizes are 448, 576 and 768px.
- **Confirm:** reserved for destructive or emailing actions (reject, suspend, cancel). It can ask for a reason that is sent to the vendor or customer.
- **Toast:** bottom-right (bottom-center on phones), up to 384px, 12px radius, lift shadow, a tone icon and an optional link action.

### Daybook (signature)
The dated ledger on the home screen. One card titled "Daybook", with filter tabs (Everything, Needs a decision, Orders). Entries are grouped under day headings (Day Label in primary, a brand-200 hairline, and an entry count), newest first. Each row reads: tabular time, a 32px marker (orange wash when open, olive wash when settled), a one-line event with an optional quoted or meta line, then its actions.

**The Inline Decision Rule.** A queue item carries its decision in its own row: a ghost Reject, then a primary Approve, Publish or Answer, right-aligned. Approve and Publish complete in place without a modal; only a reject, which emails someone, opens the confirm dialog to collect a reason.

### Key Figures and Trend Columns (signature)
One card of figure cells (see The Hairline Strip Rule). Each cell has a 13px label with an optional control or link, then a Jakarta figure. Revenue and Orders sit beside 36px-tall trend columns: 2px gaps, Lichen Column bars, Today Olive for today, hairline stubs for zero days. Columns are keyboard-focusable and show a lifted tooltip, and the same numbers are in a screen-reader table.

### Motion
Four entrance utilities, all on the expo ease-out curve: `animate-enter` (daybook day groups rise 6px over 0.45s), `animate-dialog` (dialogs and the account menu rise 8px from 98.5% scale over 0.28s), `animate-toast` (rise 10px over 0.35s) and `animate-drawer` (slide in from the left over 0.3s). Under `prefers-reduced-motion: reduce`, every animation and transition collapses to 0.01ms.

## Do's and Don'ts

### Do:
- **Do** put every grouped surface in a card: 12px radius, 1px Hairline Sage border, the card shadow, on the Warm Sage Ground.
- **Do** render every status through the shared vocabulary (`StatusBadge` / `statusInfo`), so one word always gets one label and one tone.
- **Do** set every comparable number in tabular numerals, and every headline figure in Plus Jakarta Sans.
- **Do** use the `selected` tokens for a selected tab or segment, so it inverts correctly between themes.
- **Do** keep queue decisions inline in the row: ghost Reject, then the primary decision, right-aligned.
- **Do** reserve the lift shadow for the top layer: dialogs, toasts, menus, the drawer and tooltips.
- **Do** use the four motion utilities (enter, dialog, toast, drawer) and let the global reduced-motion rule switch them off.
- **Do** add a `[data-theme="dark"]` value for every new color token that sits on a surface.

### Don't:
- **Don't** build the home screen as a KPI card grid over a chart wall; the key figures share one hairline-divided strip and the daybook is the main column.
- **Don't** use orange for anything that is not waiting on the operator, and never for a primary action.
- **Don't** encode chart emphasis with a second hue; orange against olive failed the protan check.
- **Don't** open a modal to approve or publish; modals are for confirming destructive or emailing actions.
- **Don't** invent a status color outside the six tones.
- **Don't** lighten the sidebar; it stays Night Olive in both themes.
- **Don't** set controls or body text in Plus Jakarta Sans.
