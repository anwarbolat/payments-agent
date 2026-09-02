# Welcome

## Purpose

Introduces a newly created customer to Sage through a three-step onboarding wizard before they enter the product.

## Audience

Stakeholder review

## Status

Exploring

## Author

Design playground, 25 Aug 2026

## How to find it

Complete `/get-started` and wait for the “Loading your experience…” transition, or open `/welcome` directly.

## Wizard flow

1. **`/welcome`** — Search Companies House and confirm the matched business (non-chat confirmation UI).
2. **`/welcome/setup`** — Choose onboarding intents and optionally describe the business (existing welcome form).
3. **`/welcome/getting-started`** — Personalised getting-started tasks with product navigation visible; each task opens the Copilot overlay.

Skip on any step goes to the Business feed.

## Key decisions

- The loading interstitial sits between account creation and this page.
- Product navigation and the global product header are hidden on `/welcome` and `/welcome/setup` only (focus mode).
- Left and top navigation return on `/welcome/getting-started` so Copilot opens as the same overlay used elsewhere in the product shell.
- Companies House lookup uses prototype mock data — any non-empty search returns the Rose & Rye demo profile.
- Getting-started tasks are ranked by the intents selected on page 2; unmatched tasks still appear below.
- Bank connection, invoice setup, and other tasks launch Copilot via seeded scenarios rather than the old embedded welcome chat.

## Known limitations

- Companies House search is mock-only; no live registry request is made.
- Task thumbnails use Tabler icons rather than marketing illustrations.
- Voice dictation on the setup form depends on browser Web Speech API support.

## Change log

- 2026-09-02 — Replaced form → embedded chat with a three-page wizard (company confirm, goals form, getting-started list + Copilot overlay).
