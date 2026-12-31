<p align="center">
  <img src="https://raw.githubusercontent.com/muhammedbarghou/express-starter-kit/main/assets/logo.svg" alt="express-beginner-starter logo" width="112" height="112">
</p>

<h1 align="center">express-beginner-starter</h1>

<p align="center">
  <strong>Beginner-friendly Express 5 project generator</strong><br>
  A clean Express API that installs, starts, lints and tests out of the box.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/express-beginner-starter"><img src="https://img.shields.io/npm/v/express-beginner-starter.svg" alt="npm version"></a>
  <a href="https://nodejs.org/en/about/previous-releases"><img src="https://img.shields.io/node/v/express-beginner-starter.svg" alt="node compatibility"></a>
  <a href="https://github.com/muhammedbarghou/express-starter-kit/actions/workflows/ci.yml"><img src="https://github.com/muhammedbarghou/express-starter-kit/actions/workflows/ci.yml/badge.svg" alt="build status"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MPL--2.0-brightgreen.svg" alt="license: MPL-2.0"></a>
</p>

---

> **Scaffold an Express 5 API that just works.**
> Pick a database, add JWT auth, choose your tooling — the generated project is ready to run.

- ⚡ **Zero-config start** — `npm run dev` and you're live on `/api/health`
- 🗄️ **Optional database** — MongoDB (Mongoose), PostgreSQL or MySQL (Sequelize)
- 🔐 **Optional JWT auth** — register, login and `/me` routes with bcrypt password hashing
- 🧪 **Tests included** — Vitest + Supertest, no database required
- 🧹 **Clean tooling** — ESLint, Prettier, helmet, cors, morgan and `.env` setup
- 📦 **npm and pnpm** — detects the package manager you invoked it with

## Quick start

```bash
npx express-beginner-starter create my-api
```

With pnpm, run:

```bash
pnpm dlx express-beginner-starter create my-api
```

The project then installs with pnpm and its README uses pnpm commands.

The CLI asks for anything you don't pass as a flag. Then start the server:

```bash
cd my-api
npm run dev
```

Open [http://localhost:3000/api/health](http://localhost:3000/api/health) to check that it works. If you picked a database, start it first — the README inside your project has the exact commands.

To create a project without any questions:

```bash
npx express-beginner-starter create my-api --yes --db postgres
```

## Requirements

- **Node.js** `^22.22.2 || ^24.15.0 || >=26.0.0`
- **Git** (optional) if you want the initial commit
- **Docker** (optional) if you want to run a local database easily

## CLI options

| Flag                         | Description                                       | Default                     |
| ---------------------------- | ------------------------------------------------- | --------------------------- |
| `--db <database>`            | `none`, `mongodb`, `postgres` or `mysql`          | `none`                      |
| `--auth` / `--no-auth`       | JWT register and login routes. Needs a database   | on when there is a database |
| `--tests` / `--no-tests`     | Tests with Vitest and Supertest                   | on                          |
| `--git` / `--no-git`         | A git repository with a first commit              | on                          |
| `--install` / `--no-install` | Install dependencies                              | on                          |
| `-y`, `--yes`                | Use defaults instead of asking. Needs a name      |                             |
| `--version`, `--help`        | Print the version or the help                     |                             |

Project names use lowercase letters, digits, `-`, `_` and `.`, and must start with a letter or digit.

The exit code is `0` on success, `1` when a step fails and `130` when you cancel with <kbd>Ctrl</kbd>+<kbd>C</kbd>.

## What you get

Every generated project is plain JavaScript (ES modules) with helmet, cors, morgan request logging, `.env` settings, JSON error responses, ESLint and Prettier.

```text
my-api/
├── src/
│   ├── server.js        loads .env, connects the database, listens
│   ├── app.js           the Express app
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/          with a database
│   └── routes/
├── tests/app.test.js    with tests
├── .env                 your settings, ignored by git
├── .env.example
├── eslint.config.js
├── package.json
└── README.md
```

| Option          | What it adds                                                                        |
| --------------- | ----------------------------------------------------------------------------------- |
| `--db mongodb`  | Mongoose, a database connection and a `Sample` model with create/read/update/delete |
| `--db postgres` | The same with Sequelize and `pg`                                                    |
| `--db mysql`    | The same with Sequelize and `mysql2`                                                |
| `--auth`        | A `User` model, bcrypt password hashing, JWT routes and a `requireAuth` middleware  |
| `--tests`       | Vitest and Supertest, with tests that run without a database                        |

SQL projects create missing tables on start with `sequelize.sync()`. Use migrations before you change a table that already holds real data.

### Routes

| Method | Route                | Needs      | What it does                                  |
| ------ | -------------------- | ---------- | --------------------------------------------- |
| GET    | `/api/health`        |            | Returns `{ "status": "ok" }`                  |
| GET    | `/api/samples`       | a database | Lists the samples                             |
| POST   | `/api/samples`       | a database | Creates a sample from `{ "name": "..." }`     |
| GET    | `/api/samples/:id`   | a database | Returns one sample                            |
| PUT    | `/api/samples/:id`   | a database | Renames a sample                              |
| DELETE | `/api/samples/:id`   | a database | Deletes a sample                              |
| POST   | `/api/auth/register` | `--auth`   | Creates a user from `{ "email", "password" }` |
| POST   | `/api/auth/login`    | `--auth`   | Returns `{ "token" }`                         |
| GET    | `/api/auth/me`       | `--auth`   | Returns the user who owns the token           |

### Scripts

| Command                             | What it does                                          |
| ----------------------------------- | ----------------------------------------------------- |
| `npm run dev`                       | Starts the server and restarts it when a file changes |
| `npm start`                         | Starts the server                                     |
| `npm run lint`                      | Checks the code with ESLint                           |
| `npm run format`                    | Formats the code with Prettier                        |
| `npm test` and `npm run test:watch` | Runs the tests (with `--tests`)                       |

## Website

The landing page in [`website/`](website) is a standalone Vite + React + TypeScript app with an interactive command builder, a live "what you get" preview, quick-start steps and the database and auth walkthrough. It is deployed to GitHub Pages at <https://muhammedbarghou.github.io/express-starter-kit/>.

```bash
cd website
npm install
npm run dev      # local dev server
npm test         # unit tests for the command builder
npm run build    # typecheck + production build into website/dist
```

The builder rules live in `website/src/lib/command.ts` and mirror the CLI's validation, flags, routes, packages and file counts. Pushes to `main` that touch `website/` deploy through `.github/workflows/deploy-website.yml` (enable GitHub Pages with "GitHub Actions" as the source in the repository settings).

## Work on the kit

```bash
npm install
npm test
npm run test:e2e
```

`npm run test:e2e` generates real projects and installs them. Set `E2E_DB=1` to also test against MongoDB, PostgreSQL and MySQL on their default ports, each with an `e2e` database and the default credentials from the generated `.env`.

### Release

1. Bump `version` in `package.json` and add an entry to `CHANGELOG.md`.
2. Merge to `main` once CI is green.
3. Tag and push: `git tag vX.Y.Z && git push origin vX.Y.Z`. GitHub Actions publishes to npm.

## License

[Mozilla Public License 2.0](LICENSE) © Barghou Mohamed
