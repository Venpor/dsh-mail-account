# Changelog

All notable changes to this project are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.2] - 2026-12-15

### Added

- `tests/smoke.mjs` and `npm test`: load both halves with stub objects and check the five routes and the Settings section registration.
- `.gitignore` for `node_modules/` and packed tarballs.

### Changed

- README: Chinese is the main document (`README.md`), English moved to `README.en-US.md`; both gained the `English | 简体中文` switch line and a prerequisites line in Quick start.

## [0.1.1] - 2026-12-14

### Changed

- Routes now ask the host's own request gate first — `connection.requestRejection`, or `connection.admit` on hosts that carry it — and fall back to loopback-only when neither exists.

### Fixed

- The Settings section failed to load on hosts that resolve `locale` lazily: the client module declared only `slots` in its inject list while reading `ctx.locale`, so the panel reported "cannot get property locale without inject" and never rendered. `locale` is now declared.

## [0.1.0] - 2026-12-02

### Added

- Settings section for `mcp-email-server` accounts: binding overview, in-place authorization code replacement, and an IMAP/SMTP test.
- Host routes for listing accounts, setting a secret, running a test, launching the server's management page, and pointing the plugin at a different executable.
- Writes gated by the host's own request check, a custom header, a JSON content type and a same-origin `Origin`.