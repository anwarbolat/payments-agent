# Invoices list & detail

## Purpose
Sales invoices list with status tabs, plus a full-page invoice detail view opened from a draft row — exploring list → document navigation like a production AR app.

## Audience
Stakeholder review

## Status
Exploring

## Author
Kyle Mayne — 22 Jul 2026

## How to find it
- List: `/spend/invoices` (Sales → Invoices)
- Detail (wired draft): `/spend/invoices/SI-2851` — open from **Drafts** → SI-2851 (Greenwich Deli Co)

## Key decisions
- Tabs filter by status rather than one combined table with status pills.
- Detail page reuses the Copilot invoice **document** template (not a modal or side panel).
- Only SI-2851 is clickable so far — other rows show hover but don’t navigate (prototype scope).
- Back from detail returns to Drafts via `?tab=drafts`.

## Known limitations
- Header actions (Edit, Send, Download, Print, More) are layout-only.
- Other invoice numbers don’t have detail documents yet.
- List header actions (Action Popover, Recurring invoices, New invoice) are layout-only.
- No search, sort, or bulk actions yet.

## Change log
- 22 Jul 2026 — Replaced Multi Action Button with Action Popover + Recurring invoices + New invoice header actions.
- 22 Jul 2026 — Added Drafts / Outstanding / Overdue / Paid tabs with mock invoice tables and pagination.
- 22 Jul 2026 — Row hover states; SI-2851 opens full-page invoice detail with canvas document template and action bar.
