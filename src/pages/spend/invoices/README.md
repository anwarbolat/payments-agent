# Invoices list & detail

## Purpose
A sales invoices list with status tabs, opening into a full-page invoice view. It explores list → invoice → act (record payment, chase, receipt) like a production accounts receivable app, using this product shell's Carbon styling.

## Audience
Stakeholder review

## Status
Exploring

## Author
Kyle Mayne — 22 Jul 2026

## How to find it
- List: `/invoices` (Sales → Invoices)
- Detail: `/invoices/:id?tab=<list tab>`. Click any invoice row. Old `?invoice=` links redirect here.
- New invoice: `/invoices/new`. Copilot create-invoice prompts also open it.
- Recurring: `/invoices/recurring`

## Key decisions
- Tabs filter by status (Drafts / Outstanding / Overdue / Paid / Voided) rather than one combined table with status pills. Status on the row is plain text.
- **Row click opens the full-page invoice for every invoice.** The desktop split preview was removed, so every viewport uses one detail view.
- **Detail layout** (ported from the WIP design on `ai-accounting-invoicing`, previously hard-coded to SI-2837). Same frame as the Customer record:
  - The header shows the invoice number, a status pill, and the customer and reference.
  - Next comes the one figure that matters for the state, with a plain-language sentence.
  - Then line items with totals.
  - A quiet right rail holds the customer, invoice facts, and activity.
- **The page changes by state** (`src/utils/invoiceDetailStatus.ts`):

  | State | Leads with | Primary / secondary action |
  | --- | --- | --- |
  | Draft | Draft total, "Not sent yet" | Convert invoice / Email invoice |
  | Sent, Viewed | Amount due, "Due in N days" | Record payment / Send reminder |
  | Part paid | Amount due, a received-of-total bar | Record payment / Send reminder |
  | Overdue | Amount due, "Overdue by N days" in red | Send reminder / Record payment |
  | Paid | Paid, "Paid in full on …" | Send receipt / Download PDF |
  | Voided | Total struck through, "No longer owed" | Duplicate |

  Everything else stays in the overflow menu (`detailHeaderActions` in `src/data/invoiceActions.ts`).
- Totals add "Paid" and "Amount due" rows once money has been received, following the Stripe and Xero convention.
- Previous/next arrows (with "4 of 18") step through the tab the user came from, in the list's default order.
- The customer name links to the Customer record when a matching customer exists.
- Ask Copilot stays in the header on desktop. Phones hide it because the top bar already has Copilot.
- The WIP's decorative Mapbox map was not ported. It needed an API token, added no decision-making value, and competed with the amount for attention.
- Copilot create-invoice opens `/invoices/new` and lists the fields still needed in the docked chat (customer, address, line items, dates, notes). Details given in the prompt are prefilled.
- "Duplicate my last invoice for Greenfield Café" copies SI-2866 into New invoice, with the due date re-based on today.
- Invoice settings goes to `/settings/invoicing`.

## Component mapping
- Status: Carbon `Pill` (status role, outline).
- Part-paid bar: Carbon `ProgressTracker`.
- Items: Carbon `FlatTable`.
- Actions: `ButtonNext` and `ActionPopover`.
- Success feedback: `Toast`.
- Dialogs: the existing `InvoiceActionDialogs`.
- Activity composer: reuses the Ask Copilot composer shell.
- Candidate new pattern: the "amount + sentence" summary. It is shared in spirit with the Customer record's Outstanding block.

## Known limitations
- Actions only change local prototype state. They do not call production APIs.
- Import, export, print, and PDF download are simulated.
- Line items are generated (two lines per invoice), except SI-2851, which is hand-authored.
- Previous/next ignores search and filters applied on the list.
- Customers without a Customer record (for example Camberwell Canteen) show the name as plain text.
- Recurring invoices is a short list, not a full scheduler.
- Compare versions is display-only.
- The New invoice form does not persist. Only Greenfield Café has a "last invoice" in mock data.

## Change log
- 12 Oct 2026 — Replaced the split preview and the old tabbed detail page with one full-page invoice view for every invoice. The view is ported from the WIP SI-2837 design and extended:
  - A state-aware summary, status pill and primary actions.
  - Paid and amount-due totals.
  - Previous/next navigation.
  - Customer record links.
  - Inline validation on Record payment.
  - Success toasts.
  - Activity that is correctly date-ordered and shows payments recorded in-session.
- 02 Oct 2026 — Added a Copilot "duplicate my last invoice" flow, and multi-line items with a subtotal on New invoice.
- 29 Sep 2026 — Copilot create-invoice opens New invoice (`/invoices/new`) and lists required fields in chat.
- 25 Sep 2026 — New invoice no longer launches Copilot / Business feed.
- 28 Aug 2026 — Invoicing settings at `/settings/invoicing` now hosts the invoice template editor in-page.
- 27 Aug 2026 — Aligned the invoices table with bank transactions: split next-action + chevron row controls, sticky Action column, toolbar on the right.
- 27 Aug 2026 — Brought Phase 3 trade-documents behaviours into this shell: filters, sort, column settings, search, sticky toolbar, clickable rows, status-aware actions, activity, and invoice dialogs.
- 22 Jul 2026 — Replaced Multi Action Button with Action Popover + Recurring invoices + New invoice header actions.
- 22 Jul 2026 — Added Drafts / Outstanding / Overdue / Paid tabs with mock invoice tables and pagination.
