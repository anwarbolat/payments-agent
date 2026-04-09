# Sage Design Playground

Design + prototyping sandbox for Sage designers, powered by **Carbon by Sage** and **Sage design tokens**.

## What this is for
- Fast UI explorations and clickable prototypes
- Testing interaction flows with realistic UI primitives
- Sharing runnable examples designers can iterate on

---

## Designer setup in VS Code

This repo is built to work with VS Code and GitHub Copilot Chat. Before you start, make sure you've enrolled for a GitHub Copilot licence: https://sage365.sharepoint.com/sites/Intra-DevTools/SitePages/GitHub-Copilot.aspx

### 1. Install VS Code and sign in
- Install [VS Code](https://code.visualstudio.com/)
- Sign in to **GitHub** inside VS Code
- Confirm **GitHub Copilot** is available and that Copilot Chat opens successfully

### 2. Get oriented

Use this prompt in Copilot Chat:
```text
Open this repository:
https://github.com/Sage/sbc.xd.design.playground

Then read AGENTS.md, README.md, docs/carbon-reference.md, and docs/prototyping-guidelines.md.
```

### 3. Run the app locally

Use this prompt to let Copilot walk you through the install and start the dev server:
```text
Inspect this repository, run all of the steps to set it up locally in VS Code for me.

Please:
1. Confirm the correct install and run commands from the repo.
2. Walk me through running the setup step.
3. Walk me through starting the app.
4. Tell me what URL to open once the dev server is running.
5. If anything fails, troubleshoot using the instructions already in this repo before suggesting new tools or dependencies.
```

Or run the setup manually if you prefer:
```bash
nvm use
npm run setup
npm run dev
```

### 4. Start prototyping

Use this prompt in Copilot Chat to create or update a prototype:
```text
Before proposing or making any prototype changes, read AGENTS.md, docs/carbon-reference.md, and docs/prototyping-guidelines.md.

Use each file for its intended purpose:
- AGENTS.md for hard implementation rules
- docs/carbon-reference.md for Carbon, tokens, and import reference
- docs/prototyping-guidelines.md for flow, mock data, routing, accessibility, and prototype conventions

If any request conflicts with AGENTS.md, explain the conflict and follow AGENTS.md.
```

### 5. Share a design from Figma

If you're working from an existing Figma design, you can pass the design context directly to Copilot using the Figma MCP. This lets the agent read your layout, components, and tokens before it writes any code.

First, copy the Figma node link for the frame or component you want to prototype (right-click the frame in Figma → Copy/Paste as → Copy link to selection).

Then use this prompt in Copilot Chat:
```text
Fetch the design context from this Figma node:
[paste your Figma node link here]

Use the design context to build a prototype of this screen.
```

### 6. Deploying your prototype

Once you're happy with your prototype, push your branch to GitHub and it will automatically deploy to a shareable URL.

1. Push your branch to GitHub:
   `git push origin prototype/your-branch-name`
2. Go to the repo Actions tab and wait for the workflow to complete (around 2-3 minutes)
3. Your prototype will be live at:
   `https://prototype-[your-branch-name]--sage-design-playground.netlify.app`
4. Share that URL with your stakeholders

Keep branch names short and URL-friendly. For example: `prototype/copilot-navigation` rather than `prototype/copilot-main-navigation-redesign-v2`.

---

## Key files to know

| File / folder | What it's for |
|---|---|
| `README.md` | Start here — setup and prompt entry points |
| `AGENTS.md` | Agent-only implementation rules and repo conventions |
| `docs/carbon-reference.md` | Carbon, tokens, and import reference |
| `docs/prototyping-guidelines.md` | Prototype workflow, UX quality, mock data, routing, and accessibility guidance |
| `src/pages/*` | Prototype screens |
| `src/components/*` | Shared components built from Carbon primitives |

---

## Other commands
```bash
npm run setup
npm run lint
npm run build
npm run preview
```

---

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
Expected if dependencies were missing — it auto-runs `npm install` first. Subsequent starts will be fast.

---

## References
- **Carbon Storybook**: https://carbon.sage.com
- **Carbon GitHub**: https://github.com/Sage/carbon
- **Design tokens**: https://github.com/Sage/design-tokens
