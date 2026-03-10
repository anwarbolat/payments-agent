# Sage Design Playground

Design + prototyping sandbox for Sage designers, powered by **Carbon by Sage** and **Sage design tokens**.

## What this is for
- Fast UI explorations and clickable prototypes
- Testing interaction flows with realistic UI primitives
- Sharing runnable examples designers can iterate on

## Design system rules (important)
- **Carbon + design tokens only**: use **`carbon-react`** for UI components and **`@sage/design-tokens`** for any custom styling (colors, spacing, typography). Do not hardcode style values.
- **Never use `@carbon/react`** (IBM Carbon).
- When unsure about a prop or a component, check Storybook: `https://carbon.sage.com`. For tokens, see `https://github.com/Sage/design-tokens`.

## Getting started

```bash
npm install
npm run dev
```

## Useful commands

```bash
npm run lint
npm run build
npm run preview
```

## Where things live
- **Pages**: `src/pages/*`
- **Shared components**: `src/components/*` (compose Carbon primitives here)
- **Design system reference**: `docs/design-system.md`
- **Prototyping guidelines**: `docs/prototyping-guidelines.md`
- **AI agent instructions**: `AGENTS.md`

## References
- **Carbon Storybook**: `https://carbon.sage.com`
- **Carbon GitHub**: `https://github.com/Sage/carbon`
- **Design tokens**: `https://github.com/Sage/design-tokens`
