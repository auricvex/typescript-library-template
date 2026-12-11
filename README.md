# typescript-library-template

[![CI](https://github.com/auricvex/typescript-library-template/actions/workflows/ci.yml/badge.svg)](https://github.com/auricvex/typescript-library-template/actions/workflows/ci.yml)

A template for publishable TypeScript libraries: ESM-only, strict
TypeScript, pnpm, tsdown, Biome, and Vitest, with the published package
verified — not just the source. The example API is a small `greet()`
function; replace it with your library.

What you get:

- **Three entry points teaching the subpath pattern:** a runtime-agnostic
  core (`.`), a Node entry (`./node`), and a browser entry
  (`./browser`), wired through an `exports` map with `types` first and
  pinned `.js` / `.d.ts` output extensions.
- **A core-boundary gate** (`scripts/check-boundaries.mjs`) that fails if
  the core imports `node:` modules or touches DOM globals — the shared
  tsconfig includes the DOM lib for the browser entry, so typechecking
  alone would not catch it.
- **Package verification:** publint, are-the-types-wrong
  (`attw --pack . --profile esm-only`), a tarball-contents allowlist
  check, a browser bundle-size budget, and a clean-room smoke test that
  packs the tarball, installs it into a fresh project outside the repo,
  and imports every subpath.
- **Zero runtime dependencies**, frozen-lockfile installs, weekly
  dependency audit, Dependabot.
- **Release by tag:** hand-written `CHANGELOG.md`, push `vX.Y.Z`, and
  `release.yml` verifies version/tag/changelog agreement, runs the full
  gate, creates the GitHub Release from the changelog section, and
  publishes to npm via Trusted Publishing (OIDC, with provenance). The
  only npm token ever used is a short-lived bootstrap secret for the
  first-ever publish, deleted and revoked immediately after (see
  Publishing).

## Using this template

1. Click **Use this template** on GitHub (or clone) to create your repo.
2. Rename the package. The script replaces the template name in every
   tracked file (repo URLs, package name, example dependency and
   imports). Scoped names work:

   ```sh
   ./scripts/rename.sh my-lib
   # or: ./scripts/rename.sh @my-scope/my-lib
   ```

3. Regenerate the lockfile and verify:

   ```sh
   pnpm install
   pnpm check && pnpm test && pnpm package
   ```

4. Update `description`, `keywords`, and this README; replace the greet
   example in `src/` and `test/` with your API; reset `CHANGELOG.md` to a
   fresh `[Unreleased]` section.
5. Before the first release, follow [Publishing](#publishing) — the
   bootstrap order matters.

## Quickstart

```sh
npm install typescript-library-template
```

Core entry (any runtime):

```ts
import { greet, GreetError } from 'typescript-library-template';

greet('Ada'); // { message: 'Hello, Ada!', formality: 'casual' }
greet('Ada', 'formal'); // { message: 'Good day, Ada.', formality: 'formal' }

try {
  greet('');
} catch (error) {
  if (error instanceof GreetError) console.error(error.code); // 'empty-name'
}
```

Node entry:

```ts
import { greetFromEnv } from 'typescript-library-template/node';

// Reads GREET_NAME from process.env (injectable for tests).
greetFromEnv().message;
```

Browser entry:

```ts
import { greetInDocument } from 'typescript-library-template/browser';

const el = document.querySelector('#greeting');
if (el) greetInDocument('Ada', el);
```

## API

| Export                                      | Entry       | Description                                                              |
| ------------------------------------------- | ----------- | ------------------------------------------------------------------------ |
| `greet(name, formality?)`                   | `.`         | Returns `{ message, formality }`; throws `GreetError`                    |
| `GreetError`                                | `.`         | Typed error with machine-readable `code` (`empty-name`, `name-too-long`) |
| `Formality`, `Greeting`, `GreetErrorCode`   | `.`         | Types                                                                    |
| `greetFromEnv(env?, formality?)`            | `./node`    | Greets `GREET_NAME` from the environment                                 |
| `greetInDocument(name, target, formality?)` | `./browser` | Writes the greeting into a DOM element                                   |

## Development

Prerequisites:

- **Node:** the published package supports Node `>=22.12.0`
  (`engines.node`; 22.12 is the `require(esm)` floor). Building needs a
  newer Node than running: tsdown requires `^22.18.0 || ^24.11.0`. The
  repo pins a current LTS in `.nvmrc` for development.
- **pnpm:** pinned exactly by the `packageManager` field in
  `package.json`. Corepack no longer ships with Node 25+, so install
  pnpm explicitly if your Node lacks it, e.g.
  `npm install -g pnpm@12.29.0` (match the pinned version), or use
  `corepack enable` on Node versions that still bundle Corepack. CI
  uses `pnpm/action-setup`, which reads the pin.

```sh
pnpm install --frozen-lockfile
pnpm check          # format, lint, typecheck, boundaries, exports, changelog
pnpm test           # vitest
pnpm test:coverage  # coverage gate (>= 90% on src/)
pnpm package        # build, publint, attw, tarball, bundle budget, smoke
```

`just ci` runs check + test + package if you have
[just](https://github.com/casey/just).

Notes on the gates:

- The clean-room smoke test imports `./browser` in Node. That is
  **import-only proof** that the browser entry loads without touching
  the DOM at module scope; it is not browser end-to-end coverage. This
  template ships no browser e2e — add Playwright in your library if the
  browser entry grows real DOM behaviour.
- `minimumReleaseAge` is on by default in pnpm >= 11: freshly published
  dependency versions are refused for a cooling-off period. Dependabot
  security updates for very fresh fixes may need to wait out the window
  or get a commented `minimumReleaseAgeExclude` entry in
  `pnpm-workspace.yaml` (remove it once the window passes).
- Dependency build scripts are blocked unless allowlisted in the
  `allowBuilds` map in `pnpm-workspace.yaml`, each entry with a comment
  saying why.

## Publishing

Releases publish to npm via **Trusted Publishing** (OIDC); there is no
long-lived npm token in CI. But Trusted Publishing can only be
configured on a package that already exists on npm, so the first
publish is a one-time bootstrap of the `0.0.0` placeholder —
**placeholder-first is mandatory**, so the first real release already
goes through Trusted Publishing with provenance.

### One-time bootstrap (new package only)

Keep `version` at `0.0.0` in `package.json` for this step.

1. On npmjs.com, create a **short-lived granular access token**:
   read-write, shortest expiry available, bypass 2FA for publishing.
2. Store it as a repository secret named `NPM_BOOTSTRAP_TOKEN`
   (Settings → Secrets and variables → Actions). **Never pass the
   token as a workflow input** — dispatch inputs are not secret and
   are visible in the run UI and API.
3. Dispatch the **Bootstrap npm package** workflow
   (`.github/workflows/bootstrap.yml`) and type the package name from
   `package.json` as the confirmation input. The workflow refuses to
   run if the confirmation does not match, the version is not
   `0.0.0`, the package already exists on npm, the secret is missing,
   or the repository name ends in `-template`. It runs the full gate,
   then publishes `0.0.0` with `--provenance=false --tag bootstrap`
   (provenance comes from the OIDC release workflow, not this
   one-time token publish; the placeholder never becomes `latest`).
   Tick `dry_run` to rehearse guards + gate + `npm publish --dry-run`
   without the secret and without publishing.
4. On npmjs.com, open the package's **Settings → Trusted Publisher**,
   choose **GitHub Actions**, and enter this repository's owner, name,
   and the workflow filename `release.yml` (leave the environment name
   empty unless you add one to the workflow).
5. **Delete the `NPM_BOOTSTRAP_TOKEN` repository secret and revoke
   the npm token. Do not skip this.** The bootstrap workflow is inert
   without the secret; leaving either alive defeats Trusted
   Publishing.

Manual fallback, if you would rather not use the workflow: with
`version` still `0.0.0`, run `npm login` and
`npm publish --provenance=false --access public --tag bootstrap`
from your machine
(`--provenance=false` is required because `publishConfig.provenance`
is `true` and provenance generation hard-errors outside a supported
CI environment), then do steps 4–5 above.

### Every release after the bootstrap

Bump `version` in `package.json`, move the `[Unreleased]` changelog
entries under a `## [x.y.z] - YYYY-MM-DD` heading in the same PR,
merge, then:

```sh
git tag vX.Y.Z
git push origin vX.Y.Z
```

`release.yml` verifies tag == `package.json` version == changelog
section, runs the full gate, creates the GitHub Release from the
changelog section, and publishes with provenance via OIDC. It refuses
to publish from a repository whose name ends in `-template`, so the
template itself can never be published by accident, and it checks
before acting so re-runs never republish an existing version. Use
its manual dispatch with `dry_run: true` to rehearse.

Versioning is semver with pre-1.0 discipline: while `0.x`, breaking
changes bump the minor. Raising the `engines.node` floor or removing /
renaming a subpath export is breaking.

## Variations

- **CLI:** add a `bin` field and a `src/cli.ts` entry; keep the library
  entries importable without side effects.
- **Framework peer** (e.g. SvelteKit): declare it as an optional peer
  dependency (`peerDependenciesMeta.<name>.optional: true`) with a
  dedicated subpath entry, so core consumers never install the
  framework. `autoInstallPeers: false` is already set.
- **No browser entry:** delete `src/browser/`, its `exports` entry, the
  tsdown entry, and `scripts/check-bundle.mjs` together;
  `pnpm check:exports` catches a half-removed entry.

## Licence

MIT — see [LICENSE](LICENSE).
