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
- Global Navigation is an optional, browser-persisted setting with two visions to compare:
  - **V1** — cross-Sage app switcher and a flat two-level menu.
  - **V2** — two-pane Sage rail (icon rail + area panel) from the `ai-accounting-nav` exploration.
- The three navigation styles are listed vertically on this settings page.
- Business-owner and accountant app portfolios can be previewed from the same settings page.
- The header profile picture follows Preview audience: Rose Hudson for Business owner, and the accountant portrait for Accountant.
- V1 responsive behaviour has three states: full rail, icon rail with focus/hover labels, and a mobile drawer.
- V2 keeps the two-pane frame until the mobile drawer breakpoint.

## Known limitations

- The external Sage apps are represented in the app chooser or rail, but their product content is outside this prototype.
- Purchase invoices reuse the existing Bills experience.
- Bank accounts and Transactions reuse the combined bank-account workflow with route-specific headings.
- Agents and the top-level Connectors destination are lightweight placeholders so the V2 Home panel can be clicked through. Goals is hidden from Business owner V2 Home.
- Accountant V2 Clients includes a starred section, searchable all-clients list (search is visual only), in-panel starring, and a client drill-down with account actions plus **Accountant tools** (Close books, Batch transactions, Chart of Accounts, Reconcile, Accountant Reports, Year end). Selecting a client opens the combined navigation; **All clients** returns to the list. Tool destinations are placeholders. Client context does not yet switch workspace data.
- In Global Navigation V2, Employees and Time off live under HR. AI Accounting Navigation still keeps them under Payroll.
- The supplied Miro board could not be programmatically inspected in the development environment; the implementation follows the written brief.

## Change log

- 2026-09-22 — **Navigation tab appearance** also appears on the main **Settings** page (flat nav / org menu path). `/settings/navigation` now loads the full Navigation settings page (framework previews plus appearance).
- 2026-09-23 — **Configure navigation tabs** on Settings (accounting): show/hide and reorder flat global nav items (Home locked). Preferences persist in the browser and apply to the Rose & Rye flat sidebar immediately.
- 2026-09-24 — Default **Navigation tab experience** is **Text only** (was Icons & text).
- 2026-09-24 — Flat left nav destinations (and setup guide) now have mnemonic **⌘⌥** shortcuts; icons-only tooltips show them in brackets. See **Settings → Keyboard shortcuts → Navigate**.
- 2026-09-24 — Added **Text only** to Navigation tab appearance (labels without tab icons).
- 2026-09-22 — Added **Navigation tab appearance** (Icons & text / Icons only) on this page. The choice is saved in the browser and narrows the left nav to an icon rail with hover and focus labels; numerical badges are hidden in icons-only mode.
- 2026-09-08 — Switching Preview audience to Accountant updates the header profile picture to the accountant portrait. Business owner still uses Rose Hudson.
- 2026-09-07 — Added Accountant tools section to the selected-client view (Close books through Year end) with placeholder destinations.
- 2026-09-07 — Selecting a client in Accountant V2 Clients drills into account actions with the client name, an All clients back link, and the standard accounting navigation groups.
- 2026-09-07 — Added Accountant V2 Clients panel with starred empty state, all-clients list, hover star control, and decorative search icon.
- 2026-09-07 — Accountant V2 preview clears the Home panel (no setup guide, nav items, or recent chats) and shows a blank Home page. Business owner V2 is unchanged.
- 2026-09-07 — In Global Navigation V2 Accountant preview, the identity control shows Oak & Co. Accountants instead of Rose & Rye Bakery Ltd. Business owner V2 is unchanged.
- 2026-08-28 — Added Global Navigation - V2 (two-pane Sage rail from `ai-accounting-nav`) as a third settings option, renamed the original vision to V1, and listed the styles vertically.
- 2026-08-26 — Added the persistent navigation-mode and audience controls for the first stakeholder-review build of the Global Navigation vision.
