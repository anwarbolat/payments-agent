# Accounting Modernisation — July target build

## Purpose

Focused reference prototype for the accountant → sole-trader client journey expected by July next year, cut back from the full ai-accounting exploration.

## Audience

Engineering handoff (with room to extend features on this branch).

## Status

In Review

## Author

Kyle Mayne — 17 Sep 2026

## How to find it

1. Open the app (defaults to **Accountant**, Global Navigation V2).
2. **Clients** → select **Northbridge Design** (sole trader).
3. Client panel: **Business feed**, **Transactions**, **Sales**, **Customers**, **Reports**, **Income tax**; **Accountant tools** below.

| Area | Route |
|------|--------|
| Business feed (client nav) | `/feed` (legacy `/client-feed` redirects) |
| Transactions (card / table) | `/bank/transactions` |
| Sales (invoices) | `/invoices` |
| Period review | `/accountant/reconcile` |
| Settings | `/settings/*` (mostly placeholders; banking settings kept) |
| Agents | `/agents` |

## Key decisions

- **Northbridge Design** remains the sole-trader example client (`navigation: sole-trader`, `bank-transactions` table).
- Client **Business feed** uses the same full-page feed as business-owner v2 (`BusinessFeedFullPage` at `/feed`), not the Overview landing at `/`.
- **Transactions** card view is ported from `sole-trader-updates`; table view reuses **AccountantStepTable** (aligned with Period review). No Create/Match workflow for this client.
- **Sales** expands to Invoices and Payments only (no Quotes) for sole-trader clients and persona.
- Persona toggle retained for internal comparison; default audience is **Accountant**.

## Known limitations

- **Business owner / new-product** Transactions uses the ai-accounting **BankAccountsScreen** (incoming transactions) with a bank switcher in Accounts nav; **sole-trader** (persona or Northbridge) keeps the card/table Transactions page.
- Settings panels except **Banking** (`/settings/bank-accounts`) are generic placeholders.
- VAT, payroll, HR, and other rail apps remain placeholder destinations.
- Card and table views use different mock datasets (sole-trader card data vs combined bank feed for the table).

## Change log

- 2026-09-17 — Client Home/feed routes to `/feed` (full feed with Agents and Connectors pods); Rose & Rye and Northbridge both use it.
- 2026-09-17 — Sole-trader client nav aligned to structure spec (Home/feed through Income tax) for Northbridge Design and the Sole Trader persona.
- 2026-09-17 — Business owner and new-product clients: Transactions restores legacy banking screen; Accounts nav expands to connected banks.
- 2026-09-17 — Initial July target scope: client feed, sole-trader transactions page, simplified sole-trader nav, settings placeholders, engineering handoff README.
