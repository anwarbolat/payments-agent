# Small-business platform shell

## Purpose

Explores an SMB bookkeeping platform IA inspired by classic QuickBooks Online hubs — Home, Banking, Sales, Expenses, Reports — with Sage UK wording and Ask Sage Copilot. Includes a built Bills overview under **Expenses**.

## Audience

Stakeholder review

## Status

Exploring

## Author

Design playground — Jul 2026

## How to find it

Route prefix: `/spend` for product areas (home is at `/`)
Default landing: `/` (Setup guide)
Insights: `/insights` (sidebar **Overview → Insights**)
Business feed / Copilot: `/business-feed` (sidebar **Overview → Business feed**)

Bills: `/spend/bills` (sidebar **Expenses → Bills**)  
VAT: `/spend/vat` (sidebar **Reports → VAT**)
Bank accounts: `/spend/banking` (landing) and `/spend/banking/:accountId` (account detail from the submenu)

## Information architecture

Inspired by QuickBooks Online’s familiar hubs, adapted for Sage:

| Overview | Business feed, Insights | Ask Sage Copilot feed and performance insights |
| Banking | Bank Accounts | Bank feeds & accounts |
| Sales | Customers, Invoices | Money in |
| Expenses | Expenses, Bills, Suppliers | Money out |
| Reports | Reporting, VAT | Performance & tax compliance |

Every sidebar area has a group heading and at least one destination — nothing sits alone.

## Key decisions (Bills)

- Layout follows a first-run Bills empty state adapted with Sage tokens and Carbon.
- Forwarding email uses Rose & Rye–branded AP address (`roseandrye@ap.sage.com`).
- Page title is simply **Bills**.

## Known limitations

- Most destinations are placeholders except Setup guide, Bills, and Ask Sage Copilot.
- File upload on Bills is local-only (no OCR / draft creation).
- Business feed opens the Agent Hub (composer + task board); chat opens when you send a prompt, pick a task, or select history.
- `/spend` URL prefix not renamed.

## Change log

- 2026-07-17 — On task hover, the date swaps for a subtle horizontal ActionPopover (⋯ only); row height and padding unchanged.
- 2026-07-17 — Moved Sage Copilot capabilities into a right-side Manage feed drawer; added Manage feed CTA in the Business feed header.
- 2026-07-17 — Added To review / Suggested / Complete tabs on Bank Accounts (landing and account screens); panels empty for now.
- 2026-07-17 — Cleared bank account detail screens to blank placeholders (title only) while the layout is explored.
- 2026-07-17 — Bank Accounts nav opens the submenu and a blank landing page (`/spend/banking`); choosing an account opens its detail screen (`/spend/banking/:accountId`).
- 2026-07-17 — Bank Accounts submenu opens a bank account detail screen (`/spend/banking/:accountId`) with balance and transaction feed.
- 2026-07-17 — Polished Business feed for a quieter Sage feel: simplified status treatments and copy, reduced composer height, removed staged entrance motion, and made agent settings reflect saved changes.
- 2026-07-17 — Split Business feed into a left task queue and right Copilot Agents settings summary with editable agent controls.
- 2026-07-17 — Modernised Business feed tasks into a token-based work queue with status summaries, counts, full-row actions, and quieter completed items.
- 2026-07-17 — Home is Setup guide at `/`; removed Home and Create from nav; added Insights (`/insights`); Business feed uses inbox icon.
- 2026-07-16 — Business feed route moved from `/spend/ask-sage` to `/business-feed`; legacy path redirects.
- 2026-07-16 — Home moved to `/`; `/spend/home` redirects to root.
- 2026-07-16 — Business feed nav always resets to the Agent Hub landing (clears chat/canvas state when re-entering or clicking while already on Ask Sage).
- 2026-07-16 — Business feed hub loads with a subtle staggered entrance animation (title → composer → task sections); respects reduced motion.
- 2026-07-16 — Business feed content uses Agent Hub layout (composer, To review, In progress, Complete); left copilot nav unchanged.
- 2026-07-16 — Business feed opens Ask Sage Copilot; removed footer Copilot link.
- 2026-07-16 — Added Business feed to Overview nav between Create and Home.
- 2026-07-16 — Moved Create into the Overview nav group beside Home as a standard nav item.
- 2026-07-16 — Moved Create into the left nav (between setup guide and Home); replaced header create with a help icon.
- 2026-07-16 — Removed Company from sidebar; renamed Reports → Overview to Reporting; moved VAT beside Reporting under Reports.
- 2026-07-16 — Made every nav area labelled (Overview, Banking, Sales, Expenses, Reports, Taxes, Settings) so nothing sits without a heading.
- 2026-07-16 — Reframed IA around QuickBooks-style hubs (Sales, Expenses, Banking, Taxes); Business → Settings; VAT under Taxes.
- 2026-07-16 — Added VAT under Reports (`/spend/vat`).
- 2026-07-16 — Replaced legacy Spend nav with SMB platform IA; area labels in sidebar; default landing Home; legacy path redirects.
- 2026-07-16 — Renamed from Bill Pay to Bills (nav, route `/spend/bills`, removed page eyebrow).
- 2026-07-16 — Polished Bills overview: spacing, tab chrome, dropzone/card states, drag reliability, live status announcements, and icon accuracy.
- 2026-07-16 — Added Bills overview empty state, wired to `/spend/bills`.
