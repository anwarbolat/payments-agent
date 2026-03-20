# Sage Design Playground — Agent Instructions

This file defines the rules an agent must follow before proposing or making code changes.

## Non-negotiable rules
- Use Sage Carbon only: `carbon-react`.
- Never use `@carbon/react`.
- Do not add other UI libraries unless the user explicitly asks and the repo context supports it.
- For any styling outside Carbon, use `@sage/design-tokens`.
- Do not hardcode colors, spacing, or typography.

## Carbon usage rules
- Prefer direct component imports.
- Prefer `__next__` component paths when they exist.
- Do not use deprecated props on `__next__` components.
- When unsure about imports, props, or component availability, verify in `docs/carbon-reference.md` first, then check `https://carbon.sage.com` or the Carbon export list.

## App bootstrap requirements
- `TokensWrapper` must wrap the app root.
- The required bootstrap order is `CarbonProvider` -> `GlobalStyle` -> `TokensWrapper` -> app content.
- Treat missing `TokensWrapper` support for `__next__` components as a functional bug.

## Repo conventions
- Put prototype screens in `src/pages/*`.
- Put reusable composed patterns in `src/components/*`.
- Keep dependencies lean and avoid introducing new libraries unless they are clearly needed for the prototype.

## Supporting docs
- Use `docs/carbon-reference.md` for Carbon, token, and import reference details.
- Use `docs/prototyping-guidelines.md` for flow, mock data, routing, accessibility, and prototype workflow guidance.

