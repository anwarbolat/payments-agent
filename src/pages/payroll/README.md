# Payroll

## Purpose

Give Global Navigation a Payroll IA that can sit beside Accounting, with working list pages for pay runs, payslips, pensions, PAYE, and payroll reports.

## Audience

Stakeholder review

## Status

Exploring

## Author

Design playground — 27 Aug 2026

## How to find it

Global Navigation - V2 → **Payroll**, or open `/pay-runs`.

| Area | Destinations |
| --- | --- |
| Pay | Pay runs `/pay-runs`, Payslips `/payslips` |
| Pensions | Pensions `/pensions` |
| Compliance | PAYE `/paye`, Payroll reports `/payroll/reports` |

AI Accounting Navigation still shows Pay runs, Leave, Pensions, and Employees as a single Payroll group.

## Key decisions

- Payroll owns paying people. People records, time off, and talent sit in HR.
- Pay run, payslip, and PAYE figures use the same Rose & Rye employee list so the numbers add up.
- Listing pages reuse the Customers-style table pattern (tabs, search, pagination).

## Known limitations

- Start pay run, publish, and HMRC submit actions are visual only.
- AI Accounting still lists Leave and Employees under Payroll; Global Navigation does not.

## Change log

- 2026-08-27 — Added grouped Payroll IA and listing pages for Global Navigation.
