import { describe, expect, it } from 'vitest';
import {
  DEFAULT_OPTIONS,
  buildCommand,
  getDockerSetup,
  getFileCount,
  getIncluded,
  getPackages,
  getProjectTree,
  getRoutes,
  hasAuth,
  validateProjectName,
  withDatabase,
  type BuilderOptions,
} from './command';

const options = (overrides: Partial<BuilderOptions> = {}): BuilderOptions => ({
  ...DEFAULT_OPTIONS,
  ...overrides,
});

describe('validateProjectName', () => {
  it.each(['my-api', 'api', 'api.v2', 'my_api', '0api', 'a'.repeat(214)])(
    'accepts %s',
    (name) => {
      expect(validateProjectName(name)).toBeUndefined();
    }
  );

  it('rejects empty names and names over 214 characters with the CLI message', () => {
    const message = 'Project name must be between 1 and 214 characters.';
    expect(validateProjectName('')).toBe(message);
    expect(validateProjectName('a'.repeat(215))).toBe(message);
  });

  it.each(['My-API', '-api', '.api', '_api', 'my api', 'api!', 'café'])(
    'rejects %s with the CLI message',
    (name) => {
      expect(validateProjectName(name)).toBe(
        'Project name can only use lowercase letters, digits, "-", "_" and ".", and must start with a letter or digit.'
      );
    }
  );
});

describe('withDatabase', () => {
  it('turns JWT auth off when None is selected', () => {
    const next = withDatabase(options({ database: 'postgres', auth: true }), 'none');
    expect(next.auth).toBe(false);
    expect(next.database).toBe('none');
    expect(hasAuth(next)).toBe(false);
  });

  it('turns JWT auth back on when leaving None, like the CLI default', () => {
    const none = withDatabase(options(), 'none');
    const next = withDatabase(none, 'mongodb');
    expect(next.auth).toBe(true);
    expect(hasAuth(next)).toBe(true);
  });

  it('keeps an explicit opt-out when switching between databases', () => {
    const noAuth = options({ database: 'postgres', auth: false });
    expect(withDatabase(noAuth, 'mysql').auth).toBe(false);
    expect(withDatabase(noAuth, 'mongodb').auth).toBe(false);
  });
});

describe('buildCommand', () => {
  it('builds a runnable npm command from the defaults without redundant flags', () => {
    expect(buildCommand(DEFAULT_OPTIONS)).toBe(
      'npx express-beginner-starter create my-api --yes --db postgres'
    );
  });

  it('uses pnpm dlx when pnpm is selected', () => {
    expect(buildCommand(options({ packageManager: 'pnpm' }))).toBe(
      'pnpm dlx express-beginner-starter create my-api --yes --db postgres'
    );
  });

  it('omits database and auth flags when there is no database', () => {
    expect(
      buildCommand(options({ database: 'none', auth: false, install: false }))
    ).toBe('npx express-beginner-starter create my-api --yes --no-install');
    // Even a stale auth=true must not produce an invalid --auth flag.
    expect(buildCommand(options({ database: 'none', auth: true }))).toBe(
      'npx express-beginner-starter create my-api --yes'
    );
  });

  it('adds --no-auth only when a database is present and auth is off', () => {
    expect(buildCommand(options({ database: 'mongodb', auth: false }))).toBe(
      'npx express-beginner-starter create my-api --yes --db mongodb --no-auth'
    );
    expect(buildCommand(options({ database: 'mysql', auth: true }))).toBe(
      'npx express-beginner-starter create my-api --yes --db mysql'
    );
  });

  it('encodes every disabled option in CLI order', () => {
    expect(
      buildCommand(
        options({
          database: 'postgres',
          auth: false,
          tests: false,
          git: false,
          install: false,
          packageManager: 'pnpm',
        })
      )
    ).toBe(
      'pnpm dlx express-beginner-starter create my-api --yes --db postgres --no-auth --no-tests --no-git --no-install'
    );
  });

  it('uses a placeholder for an empty name while invalid names stay visible', () => {
    expect(buildCommand(options({ name: '' }))).toBe(
      'npx express-beginner-starter create <project-name> --yes --db postgres'
    );
    expect(buildCommand(options({ name: 'My API' }))).toBe(
      'npx express-beginner-starter create My API --yes --db postgres'
    );
  });
});

describe('getRoutes', () => {
  it('always includes health, and adds sample routes with a database', () => {
    expect(getRoutes(options({ database: 'none', auth: false })).map((route) => route.path)).toEqual([
      '/api/health',
    ]);
    expect(
      getRoutes(options({ database: 'mongodb', auth: false })).map((route) => route.path)
    ).toEqual([
      '/api/health',
      '/api/samples',
      '/api/samples',
      '/api/samples/:id',
      '/api/samples/:id',
      '/api/samples/:id',
    ]);
  });

  it('adds the three auth routes only with a database and auth', () => {
    const withAuth = getRoutes(options({ database: 'postgres', auth: true }));
    expect(withAuth).toHaveLength(9);
    expect(withAuth.slice(-3).map((route) => `${route.method} ${route.path}`)).toEqual([
      'POST /api/auth/register',
      'POST /api/auth/login',
      'GET /api/auth/me',
    ]);

    expect(getRoutes(options({ database: 'none', auth: true }))).toHaveLength(1);
    expect(getRoutes(options({ database: 'postgres', auth: false }))).toHaveLength(6);
  });
});

describe('getPackages', () => {
  it('returns sorted base dependencies and dev dependencies', () => {
    expect(getPackages(options({ database: 'none', auth: false, tests: false }))).toEqual({
      dependencies: ['cors', 'dotenv', 'express', 'helmet', 'morgan'],
      devDependencies: ['@eslint/js', 'eslint', 'globals', 'prettier'],
    });
  });

  it('adds the database driver, auth and test packages for postgres', () => {
    expect(getPackages(DEFAULT_OPTIONS)).toEqual({
      dependencies: [
        'bcryptjs',
        'cors',
        'dotenv',
        'express',
        'helmet',
        'jsonwebtoken',
        'morgan',
        'pg',
        'pg-hstore',
        'sequelize',
      ],
      devDependencies: ['@eslint/js', 'eslint', 'globals', 'prettier', 'supertest', 'vitest'],
    });
  });

  it('matches each database driver to its package set', () => {
    const mongo = getPackages(options({ database: 'mongodb', auth: false, tests: false }));
    expect(mongo.dependencies).toEqual(['cors', 'dotenv', 'express', 'helmet', 'mongoose', 'morgan']);

    const mysql = getPackages(options({ database: 'mysql', auth: false, tests: false }));
    expect(mysql.dependencies).toEqual([
      'cors',
      'dotenv',
      'express',
      'helmet',
      'morgan',
      'mysql2',
      'sequelize',
    ]);
  });
});

describe('file counts and the project tree', () => {
  const fileLines = (options: BuilderOptions): string[] =>
    getProjectTree(options)
      .split('\n')
      .filter((line) => /[├└]── /.test(line) && !line.endsWith('/'));

  it.each([
    ['postgres with auth and tests', options(), 24],
    ['none without auth or tests', options({ database: 'none', auth: false, tests: false }), 15],
    ['mongodb with tests', options({ database: 'mongodb', auth: false }), 20],
    ['mysql without tests', options({ database: 'mysql', auth: true, tests: false }), 23],
    ['pnpm + postgres adds pnpm-workspace.yaml', options({ packageManager: 'pnpm' }), 25],
    ['pnpm + mongodb has no workspace override', options({ database: 'mongodb', packageManager: 'pnpm' }), 24],
  ])('%s → %i files', (_label, sample, expected) => {
    expect(getFileCount(sample)).toBe(expected);
    expect(fileLines(sample)).toHaveLength(expected);
  });

  it('shows the same directory shape the CLI writes', () => {
    expect(getProjectTree(DEFAULT_OPTIONS)).toMatchInlineSnapshot(`
      "my-api/
      ├── src/
      │   ├── server.js
      │   ├── app.js
      │   ├── config/
      │   │   ├── env.js
      │   │   └── database.js
      │   ├── controllers/
      │   │   ├── health.controller.js
      │   │   ├── samples.controller.js
      │   │   └── auth.controller.js
      │   ├── middleware/
      │   │   ├── not-found.js
      │   │   ├── error-handler.js
      │   │   └── require-auth.js
      │   ├── models/
      │   │   ├── sample.model.js
      │   │   └── user.model.js
      │   └── routes/
      │       ├── index.js
      │       ├── samples.routes.js
      │       └── auth.routes.js
      ├── tests/
      │   └── app.test.js
      ├── .env
      ├── .env.example
      ├── .gitignore
      ├── .prettierrc
      ├── .prettierignore
      ├── eslint.config.js
      ├── package.json
      └── README.md"
    `);
  });

  it('drops database, auth and test folders when they are not selected', () => {
    const tree = getProjectTree(options({ database: 'none', auth: false, tests: false }));
    expect(tree).not.toContain('models/');
    expect(tree).not.toContain('tests/');
    expect(tree).not.toContain('samples.');
    expect(tree).not.toContain('auth.');
    expect(tree).not.toContain('database.js');
    expect(tree).toMatch(/routes\/\n[│ ]*└── index\.js/);
  });

  it('adds pnpm-workspace.yaml only for SQL databases with pnpm', () => {
    expect(
      getProjectTree(options({ database: 'postgres', packageManager: 'pnpm' }))
    ).toContain('pnpm-workspace.yaml');
    expect(
      getProjectTree(options({ database: 'mysql', packageManager: 'pnpm' }))
    ).toContain('pnpm-workspace.yaml');
    expect(
      getProjectTree(options({ database: 'mongodb', packageManager: 'pnpm' }))
    ).not.toContain('pnpm-workspace.yaml');
    expect(getProjectTree(options({ database: 'postgres' }))).not.toContain('pnpm-workspace.yaml');
  });
});

describe('getDockerSetup', () => {
  it('matches the README commands and derives the database name from the project name', () => {
    expect(getDockerSetup('mongodb', 'my-api').commands).toEqual([
      'docker run --name my-api-mongodb -p 27017:27017 -d mongo:8',
    ]);
    expect(getDockerSetup('postgres', 'my-api').commands).toEqual([
      'docker run --name my-api-postgres -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:17',
      'docker exec my-api-postgres createdb -U postgres my_api',
    ]);
    expect(getDockerSetup('mysql', 'my.api').commands).toEqual([
      'docker run --name my.api-mysql -e MYSQL_ROOT_PASSWORD=root -p 3306:3306 -d mysql:8.4',
      'docker exec my.api-mysql mysqladmin -uroot -proot create my_api',
    ]);
  });
});

describe('getIncluded', () => {
  it('keeps the summary consistent with the other builders', () => {
    const included = getIncluded(DEFAULT_OPTIONS);
    expect(included.routes).toHaveLength(9);
    expect(included.fileCount).toBe(24);
    expect(included.packages.total).toBe(16);
    expect(included.packages.total).toBe(
      included.packages.dependencies.length + included.packages.devDependencies.length
    );
  });
});
