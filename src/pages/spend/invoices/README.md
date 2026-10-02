# Invoices list & detail

## Purpose
Sales invoices list with status tabs, a desktop split preview, and a full-page document — exploring list → inspect → expand like a production AR app, in this product shell’s Carbon styling.

## Audience
Stakeholder review

## Status
Exploring

## Author
Kyle Mayne — 22 Jul 2026

## How to find it
- List: `/invoices` (Sales → Invoices)
- New invoice: `/invoices/new` — also opened from Copilot create-invoice prompts
- Recurring: `/invoices/recurring`
- Detail: `/invoices/:id` — from a row’s expand control, or on narrow viewports
- Desktop split: click a row on a wide screen (`?invoice=` in the URL)

## Key decisions
- Tabs filter by status (Drafts / Outstanding / Overdue / Paid / Voided) rather than one combined table with status pills. Status on the row is plain text.
- Row click opens a desktop split preview. Expand and mobile open the full-page document.
- Detail and preview reuse the Copilot invoice document template.
- Copilot create-invoice skill opens `/invoices/new` and lists the fields still needed in the docked chat (customer, address, line items, dates, notes). Any details in the prompt (name, address, items, due date) are prefilled on the form.
- "Duplicate my last invoice for Greenfield Café" copies the customer's previous invoice (SI-2866) into New invoice: same customer details, goods, prices and notes, with the due date re-based on today using the same payment terms. Customers with no earlier invoice get a new invoice with just their name.
- New invoice supports several line items, each with a calculated amount, plus a running subtotal. Amounts are right-aligned.
- Invoice settings goes to `/settings/invoicing`.

## Known limitations
- Actions simulate local prototype state and do not call production APIs.
- Import, export, print, and PDF download are simulated.
- Recurring invoices is a short list, not a full scheduler.
- Compare versions is display-only.
- New invoice form is a dummy field layout — Save invoice returns to the list without persisting.
- Only Greenfield Café has a "last invoice" in mock data (`src/data/previousInvoicesData.ts`). SI-2866 is not yet listed on the Invoices page. VAT is not shown on New invoice.

## Change log
- 02 Oct 2026 — Added a Copilot "duplicate my last invoice" flow: New invoice opens prefilled with Greenfield Café's previous goods. New invoice now has multiple line items with amounts and a subtotal, replacing the single item field (multi-item prompts used to be squashed into one description).
- 29 Sep 2026 — Copilot create-invoice opens New invoice (`/invoices/new`) and lists required fields in chat instead of the guided canvas workflow. Header New invoice navigates to the same form.
- 25 Sep 2026 — New invoice no longer launches Copilot / Business feed; button is a stub until a local create flow exists.
- 28 Aug 2026 — Invoicing settings at `/settings/invoicing` now hosts the invoice template editor in-page (layout, colour, defaults, and live preview) instead of the Copilot canvas.
- 27 Aug 2026 — Kept the Sales Invoices page heading and header actions visible when the desktop split preview is open.
- 27 Aug 2026 — Contained the split preview in its own rounded panel with a clear gap from the invoice table, instead of a flush divider.
- 27 Aug 2026 — Aligned the invoices table with bank transactions: split next-action + chevron row controls, sticky Action column, and list toolbar pinned to the right.
- 27 Aug 2026 — Brought Phase 3 trade-documents behaviours into this shell: filters, sort, column settings, richer search, sticky toolbar, clickable rows, status-aware actions, split preview, activity, and invoice dialogs. Kept custom Carbon styling; did not copy their Drawer or Sole Trader chrome.
- 22 Jul 2026 — Replaced Multi Action Button with Action Popover + Recurring invoices + New invoice header actions.
- 22 Jul 2026 — Added Drafts / Outstanding / Overdue / Paid tabs with mock invoice tables and pagination.
- 22 Jul 2026 — Row hover states; SI-2851 opens full-page invoice detail with canvas document template and action bar.
