# New customer

## Purpose
Create-customer form exploring a two-column contact create pattern (overview + address, notes + tags) inside the product shell.

## Audience
Stakeholder review

## Status
Exploring

## Author
Kyle Mayne — 29 Sep 2026

## How to find it
- From Customers: `/customers` → **New customer**
- Direct: `/customers/new`

## Key decisions
- Layout follows a Shopify-like create contact structure, restyled with Sage Carbon and design tokens.
- Default phone country is UK (+44) to match GBP/UK prototype defaults.
- Address is collected in a dialog so the page stays lightweight until needed.
- Notes stay private copy until the pencil control opens an editor.
- Tags toggle from a fixed suggestion set for the prototype.

## Known limitations
- Save customer does not persist — it returns to the customers list.
- Clicking away after Copilot prefills the form shows a simplified “Stay on this page?” dialog. Asking Copilot to “Open …” or “Go to …” shows a Quick Pick in chat instead, and does not open that dialog.
- Opening New customer yourself, without the Copilot command, does not ask you to save before leaving.
- No validation summary or required-field blocking beyond the address dialog’s basic checks.
- “Add tags” pill is decorative; use the suggestion chips to select tags.
- Company / trading name fields are not included yet.

## Change log
- 29 Sep 2026 — Unsaved Copilot customer leave prompt uses the simplified Share-an-idea dialog shell, with stay-on-this-page copy.
- 29 Sep 2026 — Copilot “Open / Go to / Please open / Please go to {area}” opens product pages (with unsaved-customer Quick Pick when needed).
- 29 Sep 2026 — “Open / Go to {area}” after a Copilot customer draft shows a Quick Pick to save or discard.
- 29 Sep 2026 — Copilot “create a customer…” prompt opens this form prefilled and shows a Created customer summary card in chat.
- 29 Sep 2026 — Added New customer form at `/customers/new` and wired the Customers list primary action.
