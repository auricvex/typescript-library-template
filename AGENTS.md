# AGENTS.md

Engineering notes for agents and maintainers working in this repo.

## What this is

A publishable TypeScript library (ESM-only). One package at the repo
root; `examples/*` are pnpm workspace members for development only and
are never published. The greet example in `src/` is a placeholder API
teaching the shape — replace it, keep the structure.

## Stack

- pnpm (pinned via `packageManager`; CI uses `pnpm/action-setup` —
  Corepack no longer ships with Node 25+)
- TypeScript strict (`noUncheckedIndexedAccess`,
  `exactOptionalPropertyTypes`, `verbatimModuleSyntax`, …),
  `skipLibCheck: true`
- tsdown build: ESM, `.d.ts`, sourcemaps, output extensions pinned to
  `.js` / `.d.ts`, `node:` builtins external
- Biome format + lint (one tool; no ESLint/Prettier)
- Vitest + v8 coverage, thresholds >= 90% on `src/`
- publint + attw (`--pack . --profile esm-only`) + tarball allowlist +
  browser bundle budget + clean-room pack-and-install smoke test

Runtime floor is Node `>=22.12.0` (`require(esm)`); build floor is
higher (tsdown: `^22.18.0 || ^24.11.0`). `.nvmrc` pins the dev Node.

## Commands

```sh
pnpm install --frozen-lockfile
pnpm check          # format, lint, typecheck, boundaries, exports, changelog
pnpm test:coverage
pnpm package        # build, publint, attw, tarball, bundle, smoke
just ci             # all of the above
```

## Definition of done

`pnpm check`, `pnpm test:coverage`, and `pnpm package` all pass; CI
green on `main`; changelog entry under `[Unreleased]` for user-facing
changes. "It compiles" is not done — the package gate is the point.

## Boundaries (do not break)

- Core entry (`src/index.ts` + its imports): no `node:` imports, no DOM
  globals, no package imports. Enforced by
  `scripts/check-boundaries.mjs` because the shared tsconfig includes
  the DOM lib. Platform code goes in `src/node/` / `src/browser/`.
- Zero runtime dependencies unless explicitly decided otherwise.
- `exports` map and tsdown entries must agree, `types` condition first,
  `./package.json` subpath present. Enforced by
  `scripts/check-exports.mjs`.
- Tarball contains only `dist/**`, `README.md`, `LICENSE`, and
  `package.json` (npm always includes the last three). Enforced by
  `scripts/check-tarball.mjs`.
- No secrets in files, logs, or workflow inputs (dispatch inputs are
  not secret). Publishing is npm Trusted Publishing (OIDC); the sole
  exception is the one-time bootstrap: a short-lived token in the
  `NPM_BOOTSTRAP_TOKEN` repository secret, used once by
  `bootstrap.yml` to publish the `0.0.0` placeholder, then the secret
  is deleted and the token revoked. Never add a long-lived
  `NPM_TOKEN`. The release and bootstrap workflows refuse a real
  publish from a repo named `*-template`.
- Dependency build scripts blocked unless allowlisted in `allowBuilds`
  with a reason. `minimumReleaseAge` (pnpm >= 11 default) refuses fresh
  versions; exclusions are commented and temporary.

## Releases

Hand-written changelog + tag (no Changesets, no release bot). Bump
`version` and date the changelog section in the same PR; merge; push
`vX.Y.Z`. `release.yml` verifies agreement, runs the full gate, creates
the GitHub Release from the changelog section, publishes via OIDC with
provenance. First-ever publish is the one-time `bootstrap.yml`
dispatch publishing the `0.0.0` placeholder with the temporary
`NPM_BOOTSTRAP_TOKEN` secret (placeholder-first is mandatory; delete
the secret and revoke the token immediately after) — see README
"Publishing".
