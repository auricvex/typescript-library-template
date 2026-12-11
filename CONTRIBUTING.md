# Contributing

Thanks for your interest. This project is a TypeScript library built
with pnpm, tsdown, Biome, and Vitest.

## Setup

- Node: see `.nvmrc` for the development version. The package supports
  Node `>=22.12.0` at runtime; building requires `^22.18.0 || ^24.11.0`
  (tsdown).
- pnpm: pinned by the `packageManager` field in `package.json`. If your
  Node does not bundle Corepack (Node 25+), install the pinned pnpm
  explicitly, e.g. `npm install -g pnpm@12.29.0`.

```sh
pnpm install --frozen-lockfile
```

## Before opening a pull request

```sh
pnpm check          # format, lint, typecheck, boundary/exports/changelog gates
pnpm test:coverage  # tests with the coverage gate
pnpm package        # build + publint + attw + tarball + bundle + smoke
```

Or `just ci` for all three. Fix lint findings; do not disable rules to
make errors go away.

Rules that keep the package healthy:

- The core entry (`src/index.ts` and its imports) stays
  runtime-agnostic: no `node:` imports, no DOM globals. Platform code
  goes in `src/node/` or `src/browser/`. The boundary gate enforces it.
- Zero runtime dependencies by default. Adding one needs a reason in the
  PR description and a bundle-budget check.
- Every user-facing change gets a `CHANGELOG.md` entry under
  `[Unreleased]`.
- Dependency build scripts stay blocked unless allowlisted in
  `allowBuilds` (`pnpm-workspace.yaml`) with a comment saying why.
  Freshly published versions are refused for a cooling-off period
  (`minimumReleaseAge`, pnpm >= 11 default); security fixes that cannot
  wait get a commented, temporary `minimumReleaseAgeExclude` entry.

## Releases

Maintainer-only, by tag. Bump `version`, move `[Unreleased]` entries
under a dated version heading in the same PR, merge, then push
`vX.Y.Z`. The release workflow does the rest. The first-ever publish
of a new package is the one-time `bootstrap.yml` dispatch with a
temporary `NPM_BOOTSTRAP_TOKEN` secret — never a workflow input —
deleted and revoked right after (see the README's Publishing
section).
