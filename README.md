# Sage Design Playground

Design + prototyping sandbox for Sage designers, powered by **Carbon by Sage** and **Sage design tokens**.

## What this is for
- Exploring ideas quickly with real UI components, not static mocks
- Building clickable flows you can put in front of users or stakeholders
- Creating a shared space where designers can build on each other's work

---

## Getting set up

### 1. Install the tools you need

You'll need three things installed before you start:

- [VS Code](https://code.visualstudio.com/) — where you'll write prompts and run the app
- [GitHub Desktop](https://desktop.github.com/) — a visual app for managing your work without needing the terminal
- A GitHub Copilot licence — [request one here](https://sage365.sharepoint.com/sites/Intra-DevTools/SitePages/GitHub-Copilot.aspx) if you haven't already

Once VS Code is installed, sign in to GitHub from within it and confirm that Copilot Chat opens successfully.

### 2. Get the project onto your computer

1. Open **GitHub Desktop**
2. Go to **File → Clone Repository**
3. Search for `sbc.xd.design.playground` and clone it to a folder on your machine
4. Once cloned, click **Open in Visual Studio Code**

### 3. Create a personal branch before you start

Think of a branch as your own private copy of the project. Working on a branch means your changes won't affect anyone else, and you'll get your own shareable preview URL when you're done.

**To create a branch in GitHub Desktop:**

1. Open **GitHub Desktop**
2. Make sure you're on `main` (shown in the top bar)
3. Click **Current Branch → New Branch**
4. Give it a short, descriptive name — something like `copilot-navigation` or `invoice-flow`
5. Click **Create Branch**

That's it. Any changes you make from this point are saved to your branch only.

> Keep branch names short and URL-safe (letters, numbers, hyphens). This becomes part of your shareable preview link later.

### 4. Start the app

Open Copilot Chat in VS Code and paste this prompt. Copilot will handle the setup and get the app running:

```text
Inspect this repository, run all of the steps to set it up locally in VS Code for me.

Please:
1. Confirm the correct install and run commands from the repo.
2. Walk me through running the setup step.
3. Walk me through starting the app.
4. Tell me what URL to open once the dev server is running.
5. If anything fails, troubleshoot using the instructions already in this repo before suggesting new tools or dependencies.
```

Once it's running, you'll see a local URL to open in your browser — that's your live preview.

**Optional — compare UI variations with UIFork:** To flip between multiple versions of the same component without reloading, run a second terminal tab with `npm run uifork:watch` while the app is running. A small widget appears in the corner in local dev. Ask Copilot to *"Fork a version of [component] and …"* after running `npx uifork src/path/to/YourComponent.tsx` on a screen you want to explore. See [UIFork](https://github.com/sambernhardt/uifork) for details.

### 5. Start prototyping

Use this prompt in Copilot Chat whenever you want to create or update a screen:

```text
Before proposing or making any prototype changes, read AGENTS.md, docs/carbon-reference.md, and docs/prototyping-guidelines.md.

Use each file for its intended purpose:
- AGENTS.md for hard implementation rules
- docs/carbon-reference.md for Carbon, tokens, and import reference
- docs/prototyping-guidelines.md for flow, mock data, routing, accessibility, and prototype conventions

If any request conflicts with AGENTS.md, explain the conflict and follow AGENTS.md.
```

### 6. Working from a Figma design

If you're building from an existing Figma frame, you can pass the design directly to Copilot using the Figma MCP. This lets the agent read your layout, components, and tokens before writing any code.

1. Right-click the frame in Figma → **Copy/Paste as → Copy link to selection**
2. Use this prompt in Copilot Chat:

```text
Fetch the design context from this Figma node:
[paste your Figma node link here]

Use the design context to build a prototype of this screen.
```

---

## Sharing your prototype

Once you're happy with your work, here's how to get a shareable link.

### 1. Save and push your changes

In **GitHub Desktop**:

1. You'll see your changed files listed on the left
2. Add a short summary at the bottom (e.g. "Add invoice flow screens") and click **Commit to [your-branch-name]**
3. Click **Push origin** to send your changes to GitHub

### 2. Wait for the preview to build

Go to the repo's **Actions** tab on GitHub. You'll see a workflow called **Branch Preview** running. It takes about 2–3 minutes.

### 3. Open your preview link

Your preview URL follows this pattern:

```
https://[your-branch-name]--sage-design-playground.netlify.app
```

For example, a branch called `copilot-navigation` becomes:

```
https://copilot-navigation--sage-design-playground.netlify.app
```

If you're not sure of the exact URL, check the workflow log in the **Actions** tab — it'll show the deploy link at the end.

Share that URL with your stakeholders.

#### Password prompt on branch previews

Branch deploys and deploy previews are protected by a **browser password prompt** (HTTP Basic Auth) to reduce accidental sharing externally.

- **Username**: `user`
- **Password**: `xombuh-vywkoR-8jexja`

When you **delete the branch** on GitHub, the **Branch preview cleanup** workflow runs and removes the matching Netlify deploy(s), so the old preview link should stop working.

---

## Key files to know

| File / folder | What it's for |
|---|---|
| `README.md` | Start here — setup and prompt entry points |
| `AGENTS.md` | Agent-only implementation rules and repo conventions |
| `docs/carbon-reference.md` | Carbon, tokens, and import reference |
| `docs/prototyping-guidelines.md` | Prototype workflow, UX quality, mock data, routing, and accessibility guidance |
| `src/pages/*` | Prototype screens |
| `src/data/*` | Shared mock data (named exports; see `AGENTS.md`) |
| `src/components/*` | Shared components built from Carbon primitives |
| `.agents/skills/uifork` | Agent skill for UIFork (UI version switching) |

---

## Troubleshooting

**The app won't start or shows a blank page**
Ask Copilot Chat: *"The app isn't starting. Can you check the setup and fix it?"* — it'll diagnose and resolve most issues automatically.

**The app is slow to start the first time**
That's expected. It's installing dependencies in the background. Subsequent starts will be much faster.

**Wrong Node version warning**
Ask Copilot Chat: *"I'm seeing a Node version warning. Can you fix this for me?"*

**Install fails with a network error**
You may be on a network that requires a proxy. Ask Copilot: *"The install is failing with a network error. Can you help me configure a proxy and retry?"*

---

## References
- **Carbon Storybook**: https://carbon.sage.com
- **Carbon GitHub**: https://github.com/Sage/carbon
- **Design tokens**: https://github.com/Sage/design-tokens
