# Sage Design Playground — Agent Instructions

## Design system (non-negotiable)
- **Use Sage Carbon only**: the package is **`carbon-react`**.
- **Never use `@carbon/react`** (IBM Carbon).
- Do **not** add other UI libraries (MUI, Chakra, Ant, Radix, Tailwind UI, etc.).

## Use the latest Carbon
- When updating dependencies, prefer the **latest stable** version of `carbon-react`.
- If a dependency update creates a React peer dependency conflict, align React to the supported major version for `carbon-react`.

## Components available to designers
- Designers should have access to **all Carbon components** available in `carbon-react`.
- Treat the canonical component set as whatever Carbon exports for the installed version.
- When you need to confirm a component exists:
  - Check Storybook first: `https://carbon.sage.com`
  - Or verify against the source export list: `https://github.com/Sage/carbon/blob/master/src/index.ts`

## Imports (preferred patterns)
- Prefer direct component imports:
  - `import Button from 'carbon-react/lib/components/button'`
  - `import Textbox from 'carbon-react/lib/components/textbox'`
  - `import DateInput from 'carbon-react/lib/components/date'`
  - `import { FlatTable, FlatTableRow } from 'carbon-react/lib/components/flat-table'`
- For app-level setup (all three are required):
  - `CarbonProvider`: `carbon-react/lib/components/carbon-provider`
  - `GlobalStyle`: `carbon-react/lib/style/global-style`
  - `TokensWrapper`: `carbon-react/lib/components/tokens-wrapper` — **must wrap the app root**; provides the `--global-*`, `--button-*`, and `--mode-color-*` CSS variables required by all `__next__` components. Without it, `__next__` component styles will be broken.
- The correct bootstrap order is: `CarbonProvider` > `GlobalStyle` > `TokensWrapper` > app content.

## Prefer `__next__` component versions
- Where a `__next__` path exists, **always import from it** — these are the forward-compatible APIs:
  - `import Button from 'carbon-react/lib/components/button/__next__'`
  - `import Loader from 'carbon-react/lib/components/loader/__next__'`
  - `import { Tabs, Tab, TabList, TabPanel } from 'carbon-react/lib/components/tabs/__next__'`
- Do **not** use deprecated props on these components (e.g. use `variantType` not `buttonType` on Button).
- When unsure if a `__next__` version exists, check `node_modules/carbon-react/lib/components/<name>/__next__/`.

## When unsure, verify (don’t guess)
- If props aren’t obvious, **check `https://carbon.sage.com`**.
- Prefer the simplest working example over speculative “clever” usage.

## Design tokens (required for custom styling)
- For **any styling outside Carbon** (custom CSS, inline styles, layout values), use **`@sage/design-tokens`** only.
- Do **not** hardcode colors, spacing, or typography; use tokens instead.
- **Reference**: [Sage/design-tokens](https://github.com/Sage/design-tokens)
- **Usage**:
  - **CSS**: `@import url("@sage/design-tokens/css/light.css");` (or `light-all.css`, or component CSS files).
  - **JS/TS**: `import { … } from "@sage/design-tokens/js/es6";` — type definitions are included.
- Carbon components already use tokens; when adding app-level or custom styles, use the same token package.

## Repo conventions
- Put prototype screens in `src/pages/*`.
- Put reusable composed patterns in `src/components/*`.
- Keep dependencies lean; avoid introducing new libraries unless required for prototyping.

## Commands
- Install: `npm install`
- Run: `npm run dev`
- Lint: `npm run lint`
- Build: `npm run build`

