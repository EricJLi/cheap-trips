# Cheap Trips

A Next.js App Router travel discovery site using React, TypeScript, plain CSS and npm. Help travellers compare estimated costs per person across destinations.

## Start small

Check `git status -sb`. Read only the sections and files relevant to the request. Follow imports from the affected route and use targeted searches. Treat source code as authoritative if a note is stale.

- [Architecture](docs/architecture.md) for file locations, data flow and focused checks
- [Decisions](docs/decisions.md) for existing product behaviour and constraints
- [Design system](docs/design-system.md) for UI work
- [Technical notes](docs/technical-notes.md) for providers, licensing and data refreshes
- [Roadmap](docs/roadmap.md) for planning only

Avoid dumping large JSON files, image directories, lockfiles and build output into context. Inspect a single record or summarize counts. For example, run `node -p 'JSON.stringify(require("./app/catalog.json").YVR)'`. Refresh datasets only when the task calls for it.

## Working conventions

- Match nearby TypeScript and CSS. Use the installed Prettier on changed code only.
- Keep costs per person and label estimates. Preserve review before applying text filters.
- Keep credentials server-side. Never print or commit secrets. Prefer free services and mocked provider tests.
- Use a focused branch from current `main` for new work. Continue the existing branch for revisions. Stage only task files. Vercel deploys merged changes to production.
- Update the relevant short note when behaviour or ownership changes.

## Checks

Use Node 24.5+ and `npm ci` for a fresh checkout. Run `npm run dev` locally. For production checks, run `npm run build` then `npm start`. Run `node smoke.mjs` in a second terminal for desktop and mobile regressions. Choose focused checks from the architecture guide. Documentation edits generally need only link and diff checks.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
