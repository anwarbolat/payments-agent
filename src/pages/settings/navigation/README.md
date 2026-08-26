# Navigation

## Purpose

Explore how the AI Accounting vision can sit within an optional Sage Global Navigation framework while preserving the current prototype navigation as the default.

## Audience

Stakeholder review, particularly product and design leadership evaluating the relationship between Helix, global navigation, and Sage Home.

## Status

In Review

## Author

Tyler Hammond with Codex — 26 Aug 2026

## How to find it

`/settings/navigation`

## Key decisions

- AI Accounting Navigation remains the default and is not redesigned by this exploration.
- Global Navigation is an optional, browser-persisted setting.
- The Global Navigation menu shows both hierarchy levels at once, with no expanding or collapsing parents.
- Business-owner and accountant app portfolios can be previewed from the same settings page.
- Responsive behaviour has three states: full rail, icon rail with focus/hover labels, and a mobile drawer.

## Known limitations

- The external Sage apps are represented in the app chooser, but their product content is outside this prototype.
- Purchase invoices reuse the existing Bills experience.
- Bank accounts and Transactions reuse the combined bank-account workflow with route-specific headings.
- The supplied Miro board could not be programmatically inspected in the development environment; the implementation follows the written brief.

## Change log

- 2026-08-26 — Added the persistent navigation-mode and audience controls for the first stakeholder-review build of the Global Navigation vision.
