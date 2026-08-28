# HR

## Purpose

Give Global Navigation an HR IA for people, time, talent, and workplace documents, using the same listing pattern as Accounting and Payroll.

## Audience

Stakeholder review

## Status

Exploring

## Author

Design playground — 27 Aug 2026

## How to find it

Global Navigation - V2 → **HR**, or open `/employees`.

| Area | Destinations |
| --- | --- |
| People | Employees `/employees` |
| Time | Time off `/leave`, Timesheets `/timesheets` |
| Talent | Recruitment `/recruitment`, Performance `/performance` |
| Workplace | Documents `/hr/documents` |

Employees reuses the existing people list. Time off replaces the previous Leave placeholder on `/leave`.

## Key decisions

- HR owns the people directory. Payroll still calculates pay from the same employees.
- Time off keeps the `/leave` URL so existing Payroll bookmarks in AI Accounting still work.
- Candidate, review, and document records use the Rose & Rye bakery team.

## Known limitations

- Add, approve, and upload actions are visual only.
- There is no HR dashboard or calendar view yet.

## Change log

- 2026-08-27 — Added grouped HR IA and listing pages for Global Navigation.
