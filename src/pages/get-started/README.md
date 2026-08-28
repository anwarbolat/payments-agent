# Get started

## Purpose

Demonstrates a simple three-step account-creation flow before entering the Sage AI accounting homepage.

## Audience

Stakeholder review

## Status

Exploring

## Author

Design playground, 24 Aug 2026

## How to find it

Open `/get-started`. After completing the flow, use the profile menu in the product header and select **Sign out** to return.

## Key decisions

- The account flow is separated from the product shell so it feels focused and uncluttered.
- Each step validates its required information before continuing.
- Successful completion persists only a demo signed-in flag, never the entered password or account details.
- Completing the final step opens the “Loading your experience…” transition, then `/welcome`.
- A signed-in visitor who opens `/get-started` is returned to the homepage until they sign out.
- Double-clicking the Sage logo bypasses account creation and opens `/welcome` as a hidden prototype-review shortcut.

## Known limitations

- No real account is created and no authentication service is called.
- Account details exist only while the form is open and are discarded after completion.
- Refreshing before completing all three steps restarts the flow.

## Change log

- 2026-08-28 — Brought the latest loading-screen treatment from `ai-accounting-onboarding-4`: constellation background, larger liquid headline, and smoother morphing.
- 2026-08-26 — Added an accessible double-click shortcut on the Sage logo for opening `/welcome` directly during prototype reviews.
- 2026-08-25 — Matched the loading interstitial's liquid headline, circular previews, gradient motion, and timings to `ai-accounting-onboarding-4`.
- 2026-08-25 — Added the Sage Copilot loading transition and routed successful account creation to the isolated `/welcome` experience.
- 2026-08-24 — Added the three-step account-creation flow, persistent demo session, and sign-out return path for stakeholder review.
