# Contributing to Custom Note Width

Thanks for considering a contribution. This document covers how to set up the project, what the code is expected to look like and how to get a change merged.

## Code of Conduct

Everyone taking part in this project is expected to follow the [Code of Conduct](https://github.com/0skater0/.github/blob/master/CODE_OF_CONDUCT.md).

## Ways to contribute

- **Bug reports:** use the *Bug report* issue template. The [Reporting Bugs](README.md#reporting-bugs) section of the README lists what is needed, including the diagnostics report.
- **Feature requests:** use the *Feature request* issue template.
- **Theme compatibility reports:** open a PR that adds a row to the compatibility table in the README.
- **Translations:** see [Translations](#translations).
- **Code changes:** see below. For anything larger than a small fix, open an issue first so we can agree on the approach.

## Development setup

**Requirements:** Node.js 20 or newer (CI uses 20.x), npm.

```bash
git clone https://github.com/0skater0/obsidian-custom-note-width.git
cd obsidian-custom-note-width
npm install
```

**Build once** (TypeScript check plus the bundled `main.js`):

```bash
npm run build
```

**Watch mode** (rebuilds `main.js` on change):

```bash
npm run dev
```

### Project layout

| Path | Contents |
|------|----------|
| `src/main.ts` | Plugin entry point |
| `src/commands/` | Command palette commands |
| `src/note/` | Per-note width logic and YAML frontmatter handling |
| `src/statusbar/`, `src/ui/` | Status-bar slider and pills, DOM helpers |
| `src/settings/` | Settings storage and settings tab |
| `src/modals/` | Modal dialogs |
| `src/diagnostics/` | Diagnostics report |
| `src/event/` | Workspace and editor event handling |
| `src/utility/` | Shared constants, config and helpers |
| `src/i18n/` | Translations |
| `e2e/` | End-to-end test suite |
| `test-vault-master/` | Reference vault used by the end-to-end suite |

### Trying the plugin in Obsidian

`test-vault/` is ignored by git, so you create it yourself from the tracked reference vault:

1. Copy `test-vault-master/` to `test-vault/`.
2. Create a junction (Windows) or symlink from `test-vault/.obsidian/plugins/custom-note-width` to the repo root.
   ```powershell
   New-Item -ItemType Junction -Path "test-vault/.obsidian/plugins/custom-note-width" -Target "."
   ```
3. Open `test-vault` as a vault in Obsidian.
4. Enable the plugin under **Settings → Community plugins**.
5. After `npm run dev` rebuilds, reload Obsidian (`Ctrl+R`) or toggle the plugin off and on.

## Code style

- **TypeScript strict mode** is on (`tsconfig.json`). `npm run build` type-checks the project.
- **Linting:** `npm run lint` runs ESLint with the `eslint-plugin-obsidianmd` ruleset plus `@typescript-eslint/no-unnecessary-type-assertion`. CI runs it and it has to pass.
- **Naming:** `camelCase` for variables, functions and file names, `PascalCase` for classes, interfaces and types, `UPPER_SNAKE_CASE` for constants. Translation keys are lowercase, dot-separated and snake_case inside a segment (`settings.enable_slider.name`).
- **Formatting:** tabs, double quotes, semicolons, trailing commas, 100 columns (see `.prettierrc.json`). The existing code also puts every opening brace on its own line. Prettier would move them, which is why `npm run format:check` currently reports every file and is not part of CI. Please don't run `npm run format` over whole files: match the surrounding code by hand so the diff only shows your change.
- **Comments:** add JSDoc for exported functions when the types alone are not enough, and explain *why* rather than *what*.

## Commit conventions

- Write the subject in the imperative mood and keep it short, for example `Fix width reset after re-enabling the plugin`.
- One logical change per commit. Reference an issue in the body or the PR description, for example `Closes #14`.
- Don't bump the version, edit `manifest.json`, `versions.json` or `CHANGELOG.md` in a contribution. Releases are cut by the maintainer.

## Testing

There are no unit tests. Behaviour is covered by an end-to-end suite in `e2e/` that drives a real Obsidian instance through Playwright. It needs Windows with Obsidian installed at `C:\Program Files\Obsidian\Obsidian.exe` and Node.js 20 or newer. See [`e2e/README.md`](e2e/README.md) for details.

```bash
npm run build
cd e2e
npm install
node run.mjs
```

The suite deploys the `main.js`, `manifest.json` and `styles.css` from the repo root, so build first. It also closes any running Obsidian process and takes about a minute. Results land in `e2e/report/results.json`, one screenshot per test in `e2e/screenshots/`.

When you fix a bug, add a `REG*` regression test to `e2e/run.mjs` that fails without the fix. If you can't run the suite, say so in the PR and describe how you tested the change by hand in the test vault.

## Translations

The plugin ships English, German, British English, Russian and Simplified Chinese. All strings live in `src/i18n/i18n.ts`. To add a language:

1. Add a dictionary with the same keys as the `en` one.
2. Register it in the `translations` map and in `SUPPORTED_LOCALES`.
3. Add the language to the settings table and the feature list in the README.

Keep the wording short, it has to fit the status bar and the settings tab. Native-speaker review is appreciated.

## Pull requests

1. Fork the repo and create a branch from `master`.
2. Make your change and test it: `npm run lint` and `npm run build` must pass, and the end-to-end suite should too where you can run it.
3. Open the PR and fill in the template. Describe *what* changed and *why*, and reference any related issue with `Closes #N`.
4. Keep PRs small and focused, they are easier to review than large ones.

## AI-assisted contributions

AI tools are welcome here. Use whatever helps you write better code, issues or pull requests. Two things matter:

- **You stay responsible.** Only submit what you understand and can explain in your own words. Review and test AI output before you send it.
- **Say when AI did a meaningful part of the work.** A short note in the pull request description is enough, for example which tool you used and for what. It doesn't count against you.

Write issues, pull request descriptions and replies to review comments yourself. Using AI to fix grammar or translate is fine. Pull requests that look like unreviewed AI output will be closed.

## Security

Please don't report security problems in a public issue. Use GitHub's private vulnerability reporting on the repository's **Security** tab. The general policy is in the [security policy](https://github.com/0skater0/.github/blob/master/SECURITY.md).

## License

By contributing you agree that your work will be released under the [MIT License](LICENSE).
