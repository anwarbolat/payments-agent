# Copilot Automations settings

## Purpose

Lets people choose how much Sage Copilot automates incoming bank transactions, plus category coaching while they code in Pending.

## Audience

Stakeholder review.

## Status

Exploring.

## Author

Ported from `ai-accounting-banking-martino` (Martino Bilello) — 9 Sep 2026.

## How to find it

`/settings/copilot-automations` — Account & settings → Sage Copilot → Automations.

Deep-link to the incoming-transaction control with `#copilot-control`.

## Key decisions

- Automation is a three-step control: Manual, Suggest, Auto. This is the same control banking uses, so settings and the bank feed stay in sync.
- Category-change feedback turns off in Manual mode, because Copilot is not suggesting categories.
- Changes persist for the session across banking and settings (prototype shortcut — not a real account preference yet).

## Known limitations

- Settings are session-only and reset on refresh.
- Only banking automations are covered. Other Copilot automations are not on this page yet.

## Change log

- 2026-09-09 — Ported the Automations settings screen from `ai-accounting-banking-martino` so Sage Copilot → Automations is a real page instead of a placeholder.
- 2026-09-09 — Co-located the automation slider styles with the slider component so the settings page renders the same polished control as banking.
