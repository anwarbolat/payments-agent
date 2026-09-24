# Real settings spike

## Purpose

One Real settings page for the Accounting Transformation / sole-trader flat nav — Free plan, promo upgrade, business type, auto categorisation, start date, Stripe, and gated CIS.

## Audience

Stakeholder review.

## Status

In Review

## Author

Settings spike on `accounting-modernisation-spike-1-settings` — 18 Sep 2026.

## How to find it

1. Use persona **Biz owner - Accounting Transformation** (default) or Accountant → a sole-trader client (e.g. Northbridge Design).
2. Open **Settings** in the left nav.
3. Route: `/settings`

Banking remains a separate real page at `/settings/bank-accounts`.

## Key decisions

- Single canvas from flat left nav (no settings submenu).
- Plan is fixed to **Free** for the spike; upgrade opens a prototype dialog (no checkout).
- Five plan benefit bullets live in `src/data/accountingSettingsSpikeData.ts` (PRD-aligned copy for the spike).
- Business type shows **Sole trader**; Switch type explains that landlord and other journeys are out of scope.
- Auto categorisation uses `useAutoCategorisationPreference` so Settings and sole-trader Transactions stay in sync (localStorage).
- Start date uses Carbon’s date picker, defaulting to **6 April 2025**, with MTD Income Tax helper copy.
- Stripe Connect toggles a simulated connected state; Learn more is a dialog.
- CIS is **gated on Free**: benefits remain visible but controls look disabled, with Upgrade now + Learn more — not a broken empty section.
- Plan and upgrade upsell live in **one** section card: **Your plan** (Free pill, summary, upsell line), banking-style AI wash + illustration, benefit list, and a single **Upgrade now** CTA (no separate promo banner).

## Known limitations

- No real billing, Stripe onboarding, or CIS filing.
- Landlord / other business-type journeys are not implemented.
- Non-flat settings IA (preferences, billing, etc.) remains placeholders.
- Upgrade card is always visible (no dismiss).

## Change log

- 2026-09-24 — Merged standalone upgrade banner and “Your plan” into one plan section (shared AI wash, one CTA, removed duplicate promo block).
- 2026-09-24 — Distilled plan intro to one paragraph (Free pill + summary; removed repeated “You’re on the Free plan” line).
- 2026-09-18 — Restored promo AI wash; Free/Connected use shell priority-pill style; section CTAs move to pod-style footers (trailing actions).
- 2026-09-18 — Matched promo inner padding to section cards, removed dismiss control, increased space before Upgrade.
- 2026-09-18 — Moved the upgrade banner back under the Settings heading in the content stack (aligned with other sections).
- 2026-09-18 — Replaced the grey promo card with the banking-style upgrade banner; illustration pill reads CIS.
- 2026-09-18 — Replaced empty flat `/settings` shell with the Real Free sole-trader settings spike (promo, plan, business type, auto-cat, start date, Stripe, gated CIS).
