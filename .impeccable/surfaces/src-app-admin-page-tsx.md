---
version: 1
slug: "src-app-admin-page-tsx"
primary_target: "src/app/(admin)/page.tsx"
related_targets: ["src/app/(admin)/layout.tsx"]
---

## Scope

AIIR admin shell and its dashboard ("Today"). Mode: Operate. One owner/operator, desktop first, phone usable. Job: see what is waiting, clear the queues, keep orders moving, maintain catalogue and content. Every module screen (orders, products, categories, stores, customers, coupons, reviews, comments, inquiries, messages, newsletter, posts, settings, account) inherits this shell.

## Direction contract

THESIS: The admin is a daybook: the home screen is a dated ledger of what happened on AIIR, newest first, with queue items carrying their decision inline. It refuses the category default of a KPI grid over a generic chart wall.

OWN-WORLD: The storefront's olive world. Dark olive (#2f3a22) grouped sidebar with sage section labels and orange (#f97316) count badges; warm surface ground (#f6f7f1), white cards with 1px #e3e7da lines, Plus Jakarta Sans for headings and figures, Inter for UI, tabular numerals, pill status badges using one vocabulary everywhere. Light and dark via data-theme.

STORY: The operator opens the panel, reads the count waiting on them, scans today's ledger, approves or rejects a store, product or review without leaving the page, then drills into any module from the sidebar.

FIRST VIEWPORT: Left: 248px olive sidebar, groups Sales / Catalogue / Marketplace / Community / Content with live queue badges. Top bar: search and account. Main: "Today" heading with date; four KPI cards (revenue 30d, orders 30d, customers, waiting on you) with 30-day sparklines; below, the daybook card grouped by day (Today, Yesterday, date) with time, typed marker, one-line event and inline primary action (Approve/Publish/Answer/Open). Signature move: the dated ledger with inline decisions.

FORM: daybook, position 3 of the ordered structure list (dealt), seed:90830d62a09b2811

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved

- The activity feed is composed client-side from existing admin lists (orders, pending vendors/products/reviews/comments, open inquiries, unread messages) plus a sales time-series endpoint added to the backend.
