# Invoicing settings

## Purpose

Give invoice customisation a traditional settings page — layout, colour, payment terms, and a default note — with a live preview on the same screen. This replaces using the Copilot canvas as the place to edit the template.

## Audience

Stakeholder review

## Status

Exploring

## Author

Tyler Hammond — 28 Aug 2026

## How to find it

`/settings/invoicing` — Account & settings → Bookkeeping → Invoicing, or Invoice settings from the Sales invoices menu.

## Key decisions

- Editing happens in-page with Carbon form controls, not through chat or the canvas panel.
- The preview reuses the same invoice template as the welcome Copilot canvas, so onboarding and settings stay visually aligned.
- Layout uses the same Theme 1 / Theme 2 / Theme 3 segmented tabs as the Copilot invoice canvas.
- Colour uses the same circular swatch palette as the Copilot invoice canvas, including the plus swatch for a custom colour.
- Payment terms and the default note update the preview immediately.
- Changes persist in this browser, matching Navigation and other settings.

## Known limitations

- Logo is taken from Rose & Rye business details and cannot be uploaded here yet.
- Existing sales invoices in the list/detail views still use the Copilot document template, not this appearance.
- The welcome Copilot journey can still open the same preview in canvas; this page is the intended place to edit it.

## Change log

- 2026-08-28 — Swapped the accent colour field for the same circular swatch palette used in the Copilot invoice chat.
- 2026-08-28 — Swapped the layout tiles for the same Theme 1 / 2 / 3 tabs used in the Copilot invoice chat.
- 2026-08-28 — Replaced the Invoicing settings placeholder with an in-page template editor and live preview, moved out of the Copilot canvas.
