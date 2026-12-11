# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Dispatchable npm bootstrap workflow (`bootstrap.yml`): publishes
  the `0.0.0` placeholder once, using a short-lived token from the
  temporary `NPM_BOOTSTRAP_TOKEN` repository secret (never a workflow
  input), with confirmation, version, registry, and template-repo
  guards plus a dry-run rehearsal mode; delete the secret and revoke
  the token immediately after configuring Trusted Publishing.
- Initial template: ESM-only TypeScript library with core, `./node`, and
  `./browser` entries; pnpm, tsdown, Biome, Vitest; publint, attw,
  tarball, bundle-budget, boundary, exports, and clean-room smoke gates;
  tag-based release workflow publishing via npm Trusted Publishing.
