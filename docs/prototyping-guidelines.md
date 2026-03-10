# Prototyping guidelines

## What “good” looks like here
- **Flow-first**: prove the interaction, not the perfect implementation.
- **Carbon-first**: compose Carbon primitives into patterns; avoid “custom UI kits”.
- **Honest UX**: use realistic labels, empty states, and edge cases.

## Data
- Prefer mock data in the page file for early exploration.
- If you need something reusable, place it in `src/mocks/*` or `src/services/mocks/*`.
- Keep the mock layer simple (arrays + small helpers) unless the prototype demands more.

## Navigation
- Use routing for multi-screen flows.
- Keep routes obvious (`/home`, `/forms`, `/tables`, `/feedback`) and add new pages under `src/pages/*`.

## Accessibility
- Use Carbon components for core controls and overlays.
- Keep accessible names on buttons and inputs (`label`, `aria-*` props).
- Don’t hide focus states.

## Dependencies
- Default to **no new dependencies**.
- If you truly need one (e.g. charts for a prototype), add it deliberately and document why in the PR/commit message.

