# Welcome

## Purpose

Introduces a newly created customer to Sage Copilot and captures a natural-language description of their business before they enter the product.

## Audience

Stakeholder review

## Status

Exploring

## Author

Design playground, 25 Aug 2026

## How to find it

Complete `/get-started` and wait for the “Loading your experience…” transition, or open `/welcome` directly.

## Key decisions

- The loading interstitial sits between account creation and this page.
- The current home/For you page remains unchanged; this experience has its own `/welcome` route.
- Product navigation and the global product header are hidden on `/welcome` only, keeping this onboarding step focused.
- The page title and contextual controls share one horizontal row on larger screens.
- The More options menu lets customers turn the decorative background animation on or off; Off removes the gradient layers and uses a plain surface for the current visit.
- Customers first choose one or more structured intents, then optionally add detail by typing, dictating, or attaching a file.
- A labelled **Continue** action completes the form; the shared composer does not use its chat-style send action here.
- Submitting currently returns to the existing home so later onboarding experiments can be selected separately.

## Known limitations

- No description is sent to a service or stored after submission.
- Voice dictation depends on browser Web Speech API support and microphone permission.
- The post-submit personalised Copilot journey is deliberately not included in this first selective port.

## Change log

- 2026-08-26 — Hid the global product header on `/welcome` and aligned the page title and contextual controls in one left/right header row.
- 2026-08-26 — Switched form section titles and descriptions to the same Carbon Typography variants used by homepage priority cards.
- 2026-08-26 — Restyled the form section headings and supporting copy to match homepage priority cards, replacing “Optional” with contextual business-detail guidance.
- 2026-08-26 — Consolidated the welcome copy into a personalised page H1 and subtitle aligned to the Taxes page heading pattern.
- 2026-08-26 — Added a More options background-animation control, using the bank-page segmented selector styling and a plain-background Off state.
- 2026-08-26 — Added a welcome-only multi-select state with a checkmark, green outline, tinted surface, and stronger foreground.
- 2026-08-25 — Reordered onboarding into intent selection, optional detail, and an explicit Continue action without injecting intent copy into the text field.
- 2026-08-25 — Made `/welcome` enter the product shell's focus mode by default and reset it on every other route.
- 2026-08-25 — Replaced the bespoke onboarding input with the homepage's shared `CopilotChatComposer` feed configuration.
- 2026-08-25 — Matched the onboarding intent pills to the homepage Copilot quick-action buttons.
- 2026-08-25 — Aligned the loading carousel, motion treatment, welcome header, activity dialog, canvas, and composer styling with `ai-accounting-onboarding-4`.
- 2026-08-25 — Ported the welcome composer from `ai-accounting-onboarding-4` onto an isolated `/welcome` route while preserving the existing home page.
