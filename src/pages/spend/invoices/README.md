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
- Recurring: `/invoices/recurring`
- Detail: `/invoices/:id` — from a row’s expand control, or on narrow viewports
- Desktop split: click a row on a wide screen (`?invoice=` in the URL)

## Key decisions
- Tabs filter by status (Drafts / Outstanding / Overdue / Paid / Voided) rather than one combined table with status pills. Status on the row is plain text.
- Row click opens a desktop split preview. Expand and mobile open the full-page document.
- Detail and preview reuse the Copilot invoice document template.
- New invoice is a header stub for now (same as the global Create menu) and does not open Copilot.
- Invoice settings goes to `/settings/invoicing`.

## Known limitations
- Actions simulate local prototype state and do not call production APIs.
- Import, export, print, and PDF download are simulated.
- Recurring invoices is a short list, not a full scheduler.
- Compare versions is display-only.

## Change log
- 25 Sep 2026 — New invoice no longer launches Copilot / Business feed; button is a stub until a local create flow exists.
- 28 Aug 2026 — Invoicing settings at `/settings/invoicing` now hosts the invoice template editor in-page (layout, colour, defaults, and live preview) instead of the Copilot canvas.
- 27 Aug 2026 — Kept the Sales Invoices page heading and header actions visible when the desktop split preview is open.
- 27 Aug 2026 — Contained the split preview in its own rounded panel with a clear gap from the invoice table, instead of a flush divider.
- 27 Aug 2026 — Aligned the invoices table with bank transactions: split next-action + chevron row controls, sticky Action column, and list toolbar pinned to the right.
- 27 Aug 2026 — Brought Phase 3 trade-documents behaviours into this shell: filters, sort, column settings, richer search, sticky toolbar, clickable rows, status-aware actions, split preview, activity, and invoice dialogs. Kept custom Carbon styling; did not copy their Drawer or Sole Trader chrome.
- 22 Jul 2026 — Replaced Multi Action Button with Action Popover + Recurring invoices + New invoice header actions.
- 22 Jul 2026 — Added Drafts / Outstanding / Overdue / Paid tabs with mock invoice tables and pagination.
- 22 Jul 2026 — Row hover states; SI-2851 opens full-page invoice detail with canvas document template and action bar.
