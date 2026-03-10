# Design system: Carbon by Sage

This playground uses **Carbon by Sage** and **Sage design tokens**.

## Rules
- **Allowed UI library**: `carbon-react`
- **Never allowed**: `@carbon/react` (IBM Carbon)
- **Custom styling**: Use **`@sage/design-tokens`** only — no hardcoded colors, spacing, or typography. See [Design tokens](#design-tokens) below.
- When unsure about a prop, pattern, or component, check **Storybook**: `https://carbon.sage.com`

## Design tokens

**Source**: [Sage/design-tokens](https://github.com/Sage/design-tokens) — design tokens for the Sage Design System (colors, spacing, typography, etc.).

- **Package**: `@sage/design-tokens` (already a dependency).
- **When to use**: Any custom CSS, inline styles, or layout values that are not provided by Carbon components must use tokens instead of hardcoded values.
- **How to use**:
  - **CSS**: Import token CSS so variables are available, then use `var(--tokenName)` in your styles.
    - `@import url("@sage/design-tokens/css/light.css");` (or `light-all.css`, or component-specific files e.g. `@sage/design-tokens/css/components/button.css`).
  - **JS/TS**: `import { … } from "@sage/design-tokens/js/es6";` — use token values for inline styles or when building style objects. Type definitions are included.
- **Formats**: The repo also provides SCSS and Common JS; see [Sage/design-tokens](https://github.com/Sage/design-tokens) for full docs.

## Component availability (full set)
All Carbon components are available to designers via the `carbon-react` package.

If you need to confirm whether a component exists:
- Storybook: `https://carbon.sage.com`
- Canonical export list (source): `https://github.com/Sage/carbon/blob/master/src/index.ts`

## Common imports (starter reference)

| Use case | Import | Notes |
|---|---|---|
| Provider | `carbon-react/lib/components/carbon-provider` | Wrap the app |
| Global styles | `carbon-react/lib/style/global-style` | Render once near root |
| Button | `carbon-react/lib/components/button` | `buttonType`: primary, secondary, tertiary |
| Textbox | `carbon-react/lib/components/textbox` | `label`, `value`, `onChange` |
| Textarea | `carbon-react/lib/components/textarea` | `label`, `rows`, `value`, `onChange` |
| Search | `carbon-react/lib/components/search` | `label`, `value`, `onChange` |
| Select (simple) | `carbon-react/lib/components/select/simple-select` + `carbon-react/lib/components/select` | `SimpleSelect` + `Option` |
| Date | `carbon-react/lib/components/date` | `DateInput` |
| FlatTable | `carbon-react/lib/components/flat-table` | named exports |
| Form | `carbon-react/lib/components/form` | |
| Fieldset | `carbon-react/lib/components/fieldset` | |
| Message | `carbon-react/lib/components/message` | `variant`: info, success, warning, error |
| Badge | `carbon-react/lib/components/badge` | `color`: positive, negative, warning, neutral |
| Pill | `carbon-react/lib/components/pill` | |
| Box | `carbon-react/lib/components/box` | layout primitives |
| Typography | `carbon-react/lib/components/typography` | `variant`: h1–h5, p, small |
| Loader | `carbon-react/lib/components/loader` | |
| Dialog | `carbon-react/lib/components/dialog` | |
| Tooltip | `carbon-react/lib/components/tooltip` | |
| Toast | `carbon-react/lib/components/toast` | |

