# AGENTS.md

Custom Note Width is an Obsidian plugin (TypeScript) that sets the editor line width per note, with a status-bar slider. Instructions for AI coding tools. [CONTRIBUTING.md](CONTRIBUTING.md) is the source of truth for everything not listed here.

## Layout

- `src/main.ts` is the entry point. Feature code lives in `src/note/`, `src/statusbar/`, `src/settings/`, `src/modals/`, `src/commands/`, `src/diagnostics/` and `src/i18n/` (all strings in `src/i18n/i18n.ts`).
- `e2e/` is a Playwright suite that drives a real Obsidian. `test-vault-master/` is its tracked reference vault.

## Commands

Node.js 20 or newer, npm. Same commands as CI:

```bash
npm install
npm run lint     # ESLint with eslint-plugin-obsidianmd, must pass
npm run build    # tsc type check plus bundle to main.js, must pass
```

There are no unit tests. The e2e suite (`cd e2e && npm install && node run.mjs`) needs Windows with Obsidian installed and closes running Obsidian instances. If you cannot run it, say so in the PR.

## Code style

- TypeScript strict mode. `camelCase` for variables, functions and file names, `PascalCase` for classes, interfaces and types, `UPPER_SNAKE_CASE` for constants.
- Tabs, double quotes, semicolons, trailing commas, and every opening brace on its own line (Allman style).
- Do not run `npm run format` or `prettier` on `src/`: it would move every brace. Match the surrounding code by hand so the diff only shows your change.
- Comments in English, explain why rather than what. New UI text goes through `src/i18n/i18n.ts` with the same keys in every language.
- Bug fixes come with a `REG*` regression test in `e2e/run.mjs` where you can run the suite.

## Do not

- Bump the version or edit `manifest.json`, `versions.json` or `CHANGELOG.md`. The maintainer cuts releases.
- Commit `main.js` (build output, gitignored) or anything under `test-vault/`.
- Change `package-lock.json` or add a dependency unless the task needs it. Use versions published at least 7 days ago.
- Touch `.github/workflows/` or `.gitlab-ci.yml` unless asked.

## Before opening a PR

`npm run lint` and `npm run build` pass. Branch from `master`, keep the PR small and focused, fill in the PR template. The description names the AI tool and what it did, see [AI-assisted contributions](CONTRIBUTING.md#ai-assisted-contributions). Write the description and review replies yourself.
