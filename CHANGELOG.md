# Changelog

## 2.2.0

- Started with `pnpm dlx`, the CLI installs with pnpm and the project's README uses pnpm commands.

## 2.1.0

- `create` has a new look: a welcome box, colored prompts, live progress and a next-steps box.
- npm's output is hidden while dependencies install, and printed in full if the install fails.
- Installing no longer prints a Node deprecation warning on Windows.

## 2.0.0

Version 2 is a rewrite in TypeScript. Every option combination now generates a project that installs, lints, tests and starts.

### Breaking

- Removed the Passport, Jest and Mocha choices. Auth is JWT and tests use Vitest.
- Node 22.22.2+, 24.15+ or 26+ is required, both for the CLI and for generated projects.
- The project folder must not exist yet.

### Added

- Flags for every choice (`--db`, `--auth`, `--tests`, `--git`, `--install`, their `--no-` forms, and `--yes`), so the CLI can run without prompts.
- The CLI can run `npm install` and make the first git commit.
- Working JWT register, login and current-user routes.
- A samples resource backed by the chosen database.
- End-to-end tests that generate real projects and run them against MongoDB, PostgreSQL and MySQL.

### Fixed

- PostgreSQL and MySQL projects no longer crash on start.
- `.env` is loaded, and the chosen database is connected.
- `npm run lint` works in generated projects.
- `npm test` finds the generated tests.
- The CLI exits with a non-zero code when a step fails.
