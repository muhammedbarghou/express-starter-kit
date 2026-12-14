# express-beginner-starter

[![npm version](https://img.shields.io/npm/v/express-beginner-starter.svg)](https://www.npmjs.com/package/express-beginner-starter)
[![License: MPL 2.0](https://img.shields.io/badge/License-MPL_2.0-brightgreen.svg)](https://opensource.org/licenses/MPL-2.0)

Create an Express 5 project that installs, starts, lints and tests cleanly, whatever options you pick.

## Requirements

Node.js 22.22.2+, 24.15+ or 26+.

## Create a project

```bash
npx express-beginner-starter create my-api
```

With pnpm, run `pnpm dlx express-beginner-starter create my-api` instead. The project then installs with pnpm, and its README uses pnpm commands.

The CLI asks for anything you don't give as a flag. Then start the server:

```bash
cd my-api
npm run dev
```

Open http://localhost:3000/api/health to check that it works. If you picked a database, start it first: the README in your project has the commands.

## Flags

| Flag                         | What it does                                      | Default                     |
| ---------------------------- | ------------------------------------------------- | --------------------------- |
| `--db <database>`            | `none`, `mongodb`, `postgres` or `mysql`          | `none`                      |
| `--auth` / `--no-auth`       | JWT register and login routes. Needs a database   | on when there is a database |
| `--tests` / `--no-tests`     | Tests with Vitest and Supertest                   | on                          |
| `--git` / `--no-git`         | A git repository with a first commit              | on                          |
| `--install` / `--no-install` | Installs the dependencies                         | on                          |
| `-y`, `--yes`                | Uses the defaults instead of asking. Needs a name |                             |
| `--version`, `--help`        | Prints the version or the help                    |                             |

To create a project without any questions:

```bash
npx express-beginner-starter create my-api --yes --db postgres
```

Project names use lowercase letters, digits, `-`, `_` and `.`, and start with a letter or digit.

The exit code is `0` on success, `1` when a step fails and `130` when you cancel with Ctrl+C.

## What you get

Every project is plain JavaScript (ES modules) with helmet, cors, morgan request logging, settings in `.env`, JSON error responses, ESLint and Prettier.

```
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

[MPL-2.0](LICENSE)
