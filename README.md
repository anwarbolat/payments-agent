# Sage Design Playground

Design + prototyping sandbox for Sage designers, powered by **Carbon by Sage** and **Sage design tokens**.

## What this is for
- Fast UI explorations and clickable prototypes
- Testing interaction flows with realistic UI primitives
- Sharing runnable examples designers can iterate on

## Designer workflow in VS Code

If you are using this repo as a designer, treat VS Code + GitHub Copilot Chat as your working environment.

### 1. Set up VS Code
- Install VS Code.
- Sign in to **GitHub** inside VS Code.
- Confirm that **GitHub Copilot** is available in VS Code and that Copilot Chat opens successfully.
- Open this repository folder in VS Code.

### 2. Know which document to use
- **Start here**: `README.md` for setup and prompt entry points.
- **AI rules**: `AGENTS.md` for the instructions Copilot must follow before it suggests or writes code.
- **Design system reference**: `docs/design-system.md` for Carbon usage, tokens, and import patterns.
- **Prototype workflow**: `docs/prototyping-guidelines.md` for flow-first prototyping, mock data, routing, accessibility, and dependency guardrails.

## Getting started prompts

Use these prompts in VS Code Copilot Chat to get started.

### Prompt: get started with this repo

```text
Open this repository:
https://github.com/Sage/sbc.xd.design.playground

Then read AGENTS.md, README.md, docs/design-system.md, and docs/prototyping-guidelines.md.

Summarize:
1. The setup steps I need to run locally.
2. The design system rules and file locations.
3. What AGENTS.md says about Carbon usage.
```

### Prompt: guide me through app setup

```text
Inspect this repository and help me set it up locally in VS Code.

Please:
1. Confirm the correct install and run commands from the repo.
2. Walk me through running the setup step.
3. Walk me through starting the app.
4. Tell me what URL to open once the dev server is running.
5. If anything fails, troubleshoot using the instructions already in this repo before suggesting new tools or dependencies.
```

### Prompt: create or update a prototype

```text
Before proposing or making any prototype changes, read AGENTS.md, docs/design-system.md, and docs/prototyping-guidelines.md.

When you create or update a prototype, follow AGENTS.md exactly:
- Use carbon-react only.
- Never use other UI libraries or @carbon/react.
- Use @sage/design-tokens for any custom styling.
- Keep prototype screens in src/pages and reusable patterns in src/components.

If any request conflicts with AGENTS.md, explain the conflict and follow AGENTS.md.
```

## Manual setup

If you prefer to set up the app without Copilot prompts:

```bash
nvm use
npm run setup
npm run dev
```

If dependencies are missing, `npm run dev` now auto-runs `npm install` before starting Vite.

### Commands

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
