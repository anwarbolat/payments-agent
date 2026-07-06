# Chat drives actions. Canvas grounds attention.

## Purpose

Design position page for Copilot contextual actions — arguing that product actions should be orchestrated in chat, with the canvas used for viewing, selection, and focus rather than execution.

## Audience

- Internal design exploration
- Stakeholder review
- Engineering handoff (interaction model reference)

## Status

Exploring

## Author

Design playground — 03 Jul 2026

## How to find it

Route: `/chat-driven-actions`  
Nav: **Chat-driven actions** in the left sidebar

## Key decisions

- Actions initiate and complete in chat; canvas does not duplicate action bars
- Canvas roles are limited to view, focus, and select
- Entity binding and confirmations happen in the conversation thread
- The existing Copilot invoice workflow is cited as the reference implementation

## Known limitations

- Position paper only — no interactive demo beyond opening the Copilot sidebar
- Bulk row selection on the overdue-invoices canvas is proposed but not built
- “Use a different email” path is not built in the email-invoice confirmation step

## Change log

- 2026-07-06 — Outstanding invoice canvas table adds row selection checkboxes for chat-driven bulk actions
- 2026-07-06 — Added post-send step: outstanding invoices for Canny Cakes Ltd opens on canvas
- 2026-07-03 — Initial page created from design position content
