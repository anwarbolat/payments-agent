# Customer detail

## Purpose
Redesign of the Sage Accounting customer record. It leads with what the customer owes and how overdue it is, then five recent transactions plus an activity timeline. The full transaction list lives on a drill-down route. Contact details and terms sit in a quiet side rail.

## Audience
Stakeholder review

## Status
Exploring

## Author
Kyle Mayne — 12 Oct 2026

## How to find it
- From Customers: `/customers` → click any customer row
- Direct: `/customers/:customerId` (e.g. `/customers/cus-01`)
- Full activity list: `/customers/:customerId/activity` (from **View all activity** on the customer page)
- Useful examples:
  - `cus-01` Canny Cakes Ltd — overdue invoices and over its credit limit
  - `cus-09` Clapham Common Café — 31–60 day debt and a part-paid invoice
  - `cus-10` Canary Wharf Catering & Events Group — nothing owed, long name, three pages of invoices
  - `cus-17` Ainsley Technology Ltd — new customer with no invoices (empty state)

## Key decisions
- Structure follows a ledger + details rail pattern (benchmarked against Stripe, Uvodo, Midday and Xero customer pages on Mobbin).
- One headline figure, Outstanding, with a plain-language sentence about what is overdue.
- An ageing schedule (Not yet due, 1–30, 31–60, Over 60 days) replaces the old wall of ten equal-weight figures. It's the debtor ageing report accountants already use, for one customer.
- Header actions follow the list pages: one primary (New invoice), one secondary (Send statement), the rest in the overflow menu.
- **Recent activity** on the customer page shows the five newest transactions only (no tabs, search, or pagination).
- **Activity** at `/customers/:id/activity` is the full ledger with the same controls row as Customers and Invoices: status tabs, search, filter, table settings, and pagination.
- The note composer and activity timeline sit under recent activity on the main column (same pattern as invoice view).
- Contact, terms, payment history and details appear once, in the rail. The old duplicate "Contacts and Addresses" and vague "Options" tabs are gone.
- On phones the ledger keeps Invoice, Status and Outstanding and hides the date and total columns.

## Component mapping
- Header actions, empty-state action: Carbon `Button` (`__next__`) and `ActionPopover`.
- Ledger: Carbon `FlatTable` + `Pager`, styled with the shared `list-page-table` chrome.
- Status filter: existing `ListPageStatusControl`.
- Success feedback: Carbon `Toast`.
- Ageing schedule (bar + bucket legend): **not in Carbon** — candidate for a new pattern.
- Details rail (label/value sections): **not in Carbon** — candidate for a shared "record details" pattern.

## Known limitations
- All figures come from `src/data/customerDetailData.ts`. Recent invoices reuse the Invoices workspace data and open the real invoice page. Older paid history is generated to reach each customer's lifetime sales and does not open.
- The ledger shows invoices only. Credit notes and payments on account aren't modelled yet.
- Send statement and Archive/Restore are simulated with a toast and are not saved.
- New invoice opens a blank invoice; it doesn't prefill this customer yet.
- No edit-customer flow; contact details are read-only.
- No loading or error state. The data is local, so there's no fetch to wait on.

## Change log
- 13 Oct 2026 — Split **Recent activity** (five transactions on the customer page) from the full **Activity** list at `/customers/:id/activity` (tabs, search, filters, pagination). Timeline + notes sit under recents on the main column; the rail is reference-only again.
- 13 Oct 2026 — Added an **Activity** section to the details rail (note composer + timeline), matching the invoice view rail pattern; mock trail is built from customer and invoice events.
- 12 Oct 2026 — Product shell **breadcrumbs** (Customers / …) replace back links on nested pages; customer detail uses the shared trail above the page title.
- 12 Oct 2026 — Renamed the invoice ledger to **Activity**, moved status tabs onto a row below the heading, and added search / filter / table settings aligned with the Customers and Invoices lists.
- 12 Oct 2026 — Created the customer detail page (balance + ageing, invoice ledger, details rail) and wired Customers list rows to open it. Customers list figures are now derived from the same records, so list and detail always agree. Added Ainsley Technology Ltd as the empty-state example.
