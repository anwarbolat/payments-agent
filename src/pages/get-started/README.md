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
- A signed-in visitor who opens `/get-started` is returned to the homepage until they sign out.

## Known limitations

- No real account is created and no authentication service is called.
- Account details exist only while the form is open and are discarded after completion.
- Refreshing before completing all three steps restarts the flow.

## Change log

- 2026-08-24 — Added the three-step account-creation flow, persistent demo session, and sign-out return path for stakeholder review.
