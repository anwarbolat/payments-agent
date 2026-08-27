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
- The welcome layout uses the shared Copilot page maximum width and responsive padding tokens used by the Home feed.
- The page title and contextual controls share one horizontal row on larger screens.
- The canvas reuses the Business feed's slow drifting Copilot AI wash; the More options menu can turn it off and use a plain surface for the current visit.
- Customers first choose one or more structured intents, then optionally add detail by typing, dictating, or attaching a file.
- A labelled **Continue** action combines the free-text business description and selected intents into the first submitted Copilot message; the shared composer does not use its chat-style send action here.
- Submitting opens a fresh Copilot chat on the Business feed with no canvas open initially.
- Copilot acknowledges the onboarding message, then presents a read-only Companies House match inline with confirmation actions; this step does not open a canvas.
- After the business is confirmed, Copilot proactively suggests connecting Barclays Business Current (looked up via Experian) with Connect / Choose another bank / I need a business account actions.
- After bank connection and import complete, Copilot offers **Continue to set up invoices** and **See transactions**.
- Choosing Continue to set up invoices confirms an invoice template for Kyle sourced from Companies House and roseryebakery.co.uk, and automatically opens the personalised invoice preview canvas (ported from ai-accounting-onboarding-4). Chat offers Theme 1–3 tabs plus Use this style / Pick a different colour (full colour palette from onboarding-4).
- Choosing Connect to Barclays opens a faux Open Banking browser window; Connect shows a brief connecting delay and in-window success, then chat confirms connection success followed by transaction import progress and success.
- A “2 sources” chip under the company card shows that the match used Companies House and Experian; opening it previews those providers without linking out.
- The bank suggestion uses a “1 source” chip for Experian only.
- Chat history (recents) is hidden for this first-time onboarding Copilot thread.

## Known limitations

- The submitted onboarding message uses the prototype Copilot response flow and is not sent to a live service.
- Companies House details are realistic mock data ported from the onboarding prototype; no live registry request is made.
- The sources preview lists Companies House and Experian as informational only — items are not links and no live credit check is performed.
- The Barclays suggestion is prototype mock data attributed to Experian; no live Open Banking or credit lookup is performed.
- The invoice template canvas is a visual preview ported from `ai-accounting-onboarding-4`; colour-theme editing and sample-send flows are not included yet.
- Voice dictation depends on browser Web Speech API support and microphone permission.
- The post-submit personalised Copilot journey is deliberately not included in this first selective port.

## Change log

- 2026-08-27 — Added Theme 1–3 layout tabs in chat, Use this style confirmation, and Pick a different colour palette for the invoice template canvas.
- 2026-08-26 — Replaced the blank invoice canvas with the personalised invoice template preview from `ai-accounting-onboarding-4`, adapted for Rose & Rye.
- 2026-08-26 — After bank import, added Continue to set up invoices / See transactions; invoice path opens a blank canvas with Companies House and roseryebakery.co.uk sources.
- 2026-08-26 — After Connect in the Barclays mock, added a connecting delay, in-window success, then sequenced chat success for connection and transaction import.
- 2026-08-26 — Connect to Barclays opens a faux Open Banking browser mock with a waiting card in chat, then an importing-transactions confirmation.
- 2026-08-26 — After company confirmation, Copilot proactively suggests connecting Barclays Business Current via Experian, with Connect / Choose another bank / I need a business account actions.
- 2026-08-26 — Hid the Recent chats control during the welcome onboarding Copilot thread for a first-time-user experience.
- 2026-08-26 — Renamed the onboarding Copilot thread title to match the welcome greeting (e.g. “Kyle, let's make Sage work for you”).
- 2026-08-26 — Added a “2 sources” chip between the Companies House card and confirmation actions, opening a profile-menu-style preview of Companies House and Experian.
- 2026-08-26 — Replaced the generic invoice response with a purpose-built onboarding acknowledgement, inline Companies House record, and standard business-confirmation actions without opening a canvas.
- 2026-08-26 — Connected **Continue** to a fresh Copilot chat, submitting the business description followed by a natural-language summary of selected intents as the first user message.
- 2026-08-26 — Aligned `/welcome` to the Home feed's shared maximum width and responsive page padding.
- 2026-08-26 — Replaced the pointer-following background orbs with the Business feed's slower drifting Copilot gradient wash for a consistent product experience.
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
