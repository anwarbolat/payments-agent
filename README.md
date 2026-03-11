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
nvm use
npm run setup
npm run dev
```

If dependencies are missing, `npm run dev` now auto-runs `npm install` before starting Vite.

## Useful commands

```bash
npm run setup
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

## Troubleshooting

### `vite: command not found` or blank `node_modules`
Dependencies were not installed. Run:
```bash
npm run setup
npm run dev
```
`npm run dev` also auto-installs if dependencies are missing.

### Install fails with `ENOTFOUND` or `ETIMEDOUT`
You may be on a network that requires a proxy. Set it before running install:
```bash
npm config set proxy http://<proxy-host>:<port>
npm config set https-proxy http://<proxy-host>:<port>
npm run setup
```
Remove the proxy config afterwards if it is not needed globally:
```bash
npm config delete proxy
npm config delete https-proxy
```

### Wrong Node version warnings
The project targets the version in `.nvmrc`. If you use nvm:
```bash
nvm install
nvm use
npm run setup
```
If you use Volta: run `volta pin node@$(cat .nvmrc)` once to pin it project-wide.

### `npm run dev` is slow on first run
This is expected if dependencies were missing — it auto-runs `npm install` first. Subsequent `dev` starts will be fast.

## References
- **Carbon Storybook**: `https://carbon.sage.com`
- **Carbon GitHub**: `https://github.com/Sage/carbon`
- **Design tokens**: `https://github.com/Sage/design-tokens`
