# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Coverage thresholds for both workspaces, enforced in CI
- Security jobs on pull requests: dependency audit (`audit-ci`)
- Standalone CodeQL workflow (advanced setup) so code scanning can enable on
  the public repository
- Deployment configuration for Vercel (frontend) and Render (backend)
- `CHANGELOG.md`, `CODEOWNERS`, and `.nvmrc`
- `/.well-known/security.txt` disclosure endpoint referenced by `SECURITY.md`

### Security

- Forced `ws` to 8.23.1 and refreshed `engine.io` to 6.6.13 and
  `socket.io-adapter` to 2.5.9. `engine.io-client` 6.6.7 still depends on
  `ws` ~8.21.0, which is affected by
  [GHSA-37g9-w4hg-h9qr](https://github.com/advisories/GHSA-37g9-w4hg-h9qr)
  (memory exhaustion via unbounded pong responses). `engine.io` before 6.6.12
  is affected by
  [GHSA-v775-f652-7rv6](https://github.com/advisories/GHSA-v775-f652-7rv6)
  (denial of service on an unhandled upgrade error)
- Forced `shell-quote` to 1.12.0. `concurrently` 10.0.5 still depends on 1.9.0,
  which is affected by [GHSA-pqg4-j6r4-53mv](https://github.com/advisories/GHSA-pqg4-j6r4-53mv)
  (`quote()` command injection)
- Resolved 11 advisories via in-range dependency upgrades, including a critical
  `shell-quote` issue and memory-exhaustion denial-of-service bugs in `ws` and
  `socket.io-parser` that affect the replay WebSocket path
- One remaining `js-yaml` advisory reachable only through `@nestjs/swagger` is
  allowlisted with a rationale and review trigger in
  [`audit-ci.jsonc`](audit-ci.jsonc)

### Changed

- README now leads with a live demo section, screenshots, and engineering highlights
- Node engine requirement pinned to `>=22`, matching CI and `.nvmrc`

### Fixed

- Removed stray `@nestjs/common` and `@nestjs/core` runtime dependencies from the
  workspace root; they belong to `apps/backend`
- Moved `shadcn` (a CLI) out of the frontend's production dependency graph
- Build-generated `llms.txt` / `llms-full.txt` are no longer tracked, so a build
  no longer dirties the working tree
- `apps/frontend/.env.example` is now committed. A blanket `.env*` ignore rule
  had been silently excluding it, so the `cp apps/frontend/.env.example ...`
  step in the setup instructions failed on a fresh clone
