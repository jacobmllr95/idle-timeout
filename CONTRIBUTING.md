# Contributing

Thanks for taking the time to improve `idle-timeout`.

This is a small library, so the contribution process should stay lightweight: clear issue, focused change, passing checks.

## Before Opening a Pull Request

- Search existing issues and pull requests first.
- For larger changes, open an issue before starting implementation.
- Keep pull requests focused on one bug fix or feature.
- Do not include generated or unrelated changes unless they are required.
- Do not report security vulnerabilities publicly. See [SECURITY.md](SECURITY.md) instead.

## Local Development

This project uses Node.js and pnpm.

Requirements:

- Node.js `^22.22.2 || ^24.15.0 || >=26.0.0`
- pnpm `12.28.0`

Setup:

```bash
pnpm install
```

Useful commands:

```bash
pnpm typecheck
pnpm lint
pnpm format:check
pnpm test
pnpm test:coverage
pnpm build
pnpm check:package
pnpm prettify
```

`pnpm typecheck` uses the native TypeScript 7 compiler to first check library sources with
`isolatedDeclarations` through `tsconfig.json`, then check the library, tests, configuration files,
and maintenance scripts through `tsconfig.check.json`. The build uses Oxc to generate declarations;
the isolated declaration check ensures library exports have the type annotations it requires.
Declaration maps link the published types back to the TypeScript sources included in the package.

Oxlint enforces correctness, suspicious-code, and type-aware rules from `.oxlintrc.json` across the same code.
Oxfmt handles formatting through `.oxfmtrc.json`, so lint and formatting rules do not overlap.
The configuration keeps the existing style: 100-column line width, single quotes, and no trailing commas.
Import and `package.json` key sorting are disabled.
`pnpm prettify` also formats JSON, YAML, and build configuration files; generated files and the lockfile are ignored.

`pnpm check:package` builds the library, checks native ESM and CommonJS package imports and declared entry points,
and enforces raw and gzip byte budgets for all six JavaScript bundles. Budgets live in `scripts/check-package.mjs`;
adjust them only for intentional, reviewed size increases. These checks run in CI and before publishing.

Each build also validates the packed package with publint and Are the types wrong? using its strict
profile, covering ESM and CommonJS consumers under Node.js and bundler module resolution.

CI installs with `--ignore-scripts` and builds explicitly once per job through `pnpm check:package`
or `pnpm test:e2e`. The release job packs the checked artifacts with `pnpm pack --ignore-scripts`
and publishes that tarball with npm, avoiding another `prepare` run even on older npm versions.
The `prepare` hook remains enabled for local and Git installations.

For browser tests, install the Playwright browsers once:

```bash
pnpm exec playwright install
pnpm test:e2e
```

`pnpm test:e2e` builds the current sources before testing both UMD variants.

## Pull Request Checklist

Before opening or updating a pull request, please make sure:

- The change is covered by unit tests or e2e tests when behavior changes.
- `pnpm typecheck` passes.
- `pnpm lint` passes.
- `pnpm format:check` passes.
- `pnpm test:coverage` passes.
- `pnpm build` passes.
- `pnpm check:package` passes.
- Dependency changes are intentional and reflected in `pnpm-lock.yaml`.
- Public API changes are documented in `README.md`.

## Commit Messages

Use short, focused commit messages that follow the existing Conventional Commit style:

- `fix: handle destroyed timeout instances`
- `feat: add browser activity option`
- `docs: clarify release process`
- `chore: update package metadata`
- `chore(deps): bump vitest`

Prefer `fix` for bug fixes, `feat` for user-facing API additions, `docs` for documentation-only changes, and `chore` for maintenance that does not change the runtime API.

## Reporting Bugs

Bug reports are most helpful when they include:

- The `idle-timeout` version.
- Browser and runtime versions.
- A minimal reproduction.
- Expected behavior.
- Actual behavior.

If the behavior depends on timers or browser events, please include the smallest example that demonstrates the issue.

## Proposing Features

Please describe:

- The use case.
- Why the existing API is not enough.
- Any compatibility concerns for browser users.

Small, composable API additions are preferred over broad abstractions.

## Dependency and Release Changes

Dependency, workflow, and publishing changes affect the package supply chain. Please keep them easy to review:

- Explain why each dependency change is needed.
- Avoid adding runtime dependencies unless there is a strong reason.
- Keep GitHub Actions permissions minimal.
- Preserve npm provenance and trusted publishing.
- Do not introduce long-lived publishing tokens.

Dependabot checks for version updates every Monday and groups all npm dependencies into one pull
request and all GitHub Actions into another, including major updates. Each ecosystem is limited to
one open version-update pull request. Security updates use separate groups per ecosystem and are
triggered independently of the weekly schedule and version-update pull request limit.

## Code Style

Follow the existing TypeScript style and keep comments focused on behavior that is not obvious from the code. Formatting is handled by Oxfmt.
