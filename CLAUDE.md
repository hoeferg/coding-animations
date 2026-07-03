# CLAUDE.md — coding-animations

Source of truth for any agent working in the `hoeferg/coding-animations` repo.
Read this first before doing anything.

## What this repo is

A static single-page website that displays different GIFs from buttons on a home
screen. Matrix theme: black background, green (`#00ff41`) text and glow, monospace
font. Pure HTML/CSS/JS — **no build step, no backend, no framework.**

- Entry point: `index.html` (everything lives here for now — inline CSS + JS).
- Local preview: `python -m http.server <port>` from the repo root, then open
  `http://localhost:<port>`. `file://` URLs are blocked in the Playwright MCP
  browser, so always preview over the local HTTP server.

## Git & branching (git-guard is technically enforced)

- **A global `git-guard` hook (`~/.claude/hooks/git-guard.ps1`) hard-blocks any
  `git push` to `main`.** Agents must NEVER push to `main`. `main` is Gayle's to
  push — she runs the push herself with the `!` prefix, or merges a PR on GitHub.
- `main` is the base / default branch. There is **no** `development` branch here.
- Each piece of work = a short-lived topical branch: `feat/*`, `fix/*`, `chore/*`.
  Land it via a PR into `main`, then delete the branch.
- **Require Gayle's explicit "go" before any `git push` or `gh pr create`.** Never
  infer permission to push or open a PR.
- **Branch cap:** at most **2** of hoeferg's topical branches on `origin` at once;
  **zero** at end of day. `main` is exempt — never counted or deleted. Unfinished
  work stays local; never park a topical branch on GitHub overnight.
- Backups are local only — never push a backup branch to GitHub.

## Testing / preview with Playwright

- Use the **headed** Playwright MCP browser (visible), never headless.
- Serve over `python -m http.server` and navigate to `http://localhost:<port>`
  (`file://` is blocked).
- Close the browser when finished; Gayle will ask you to reopen when it's time to
  test the site again.

## Engineering standards

This repo lives under `hirehumble/`, so uphold the fleet engineering standards at
`C:\Users\Gayle\Documents\hirehumble\engineering-standards\ENGINEERING_STANDARDS.md`
for any non-trivial work. **Never push the `engineering-standards` repo to GitHub**
(local-only, hook-blocked).

## Parallelism

Use subagent instances to run independent tasks concurrently.

## Not applicable to this repo

This is a static site, so the cardnerds infrastructure rules do **not** apply here
and should be ignored unless the repo grows to need them: no `hh-dev-arc` / ARC CI
runners, no `.github/workflows` cost rules, no Alembic migrations, no
`kubectl`/ArgoCD/`k8s-manifests`, no tenant API credentials, no backend/frontend
test suites, no `runway-*` deploy slots.
