# Connectors network

## Purpose

Explore a visual connector map that shows external services converging on a shared Sage workspace.

## Audience

Stakeholder review.

## Status

Exploring.

## Author

Rowan Falconer — 21 Aug 2026.

## How to find it

Open **Account and settings → Sage Copilot → Connectors** (`/settings/connectors`). The previous `/connectors` path redirects here.

## Key decisions

- The supplied shadcn animated-beam pattern is adapted to the existing Sage Carbon and design-token stack.
- Native SVG and CSS provide the travelling beam pulses, avoiding an additional animation dependency.
- The map remains readable when motion is reduced or unavailable.
- Service names are illustrative and do not claim commercial availability.
- The Figma connector catalogue is placed beneath the workspace map and adapted to Sage Carbon controls and typography.
- Catalogue items use Sage Carbon Tile, Box, Typography, Button and Loader components; custom CSS is limited to responsive columns, logo sizing and text truncation.
- Connect buttons simulate an authorisation state without contacting a provider.

## Known limitations

- Connector availability and data access are illustrative; no external service is connected.
- All Connect actions currently use simulated connection feedback rather than a live provider flow.
- Catalogue marks use Tabler brand icons already in the shell, not remote Figma export URLs.

## Change log

- 1 Sep 2026 — Replaced expired Figma MCP asset URLs on catalogue cards with Tabler brand icons so connector marks load offline.
- 28 Aug 2026 — Moved Connectors into Account and settings → Sage Copilot at `/settings/connectors`, keeping the workspace map and catalogue from the `ai-accounting-nav` exploration. `/connectors` now redirects to the settings route.
- 21 Aug 2026 — Replaced the Connectors placeholder with an accessible, responsive animated service map centred on Sage.
- 21 Aug 2026 — Added the Figma-sourced connector catalogue and MCP empty state beneath the animated workspace, with simulated connection feedback for stakeholder review.
- 21 Aug 2026 — Linked Stripe’s Connect action to the existing Copilot canvas Stripe onboarding flow.
- 21 Aug 2026 — Refactored the connector catalogue onto Sage Carbon layout, card, typography and spacing primitives while preserving responsive behaviour.
- 21 Aug 2026 — Replaced elevated catalogue cards with flatter Carbon Tiles and increased section and row spacing for clearer scanning.
