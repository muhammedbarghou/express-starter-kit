/**
 * Pure rules and project-shape helpers behind the command builder.
 *
 * These mirror the real CLI (`src/options.ts`, `src/resolve-options.ts`,
 * `src/create-project.ts` and the templates) so the website never promises a
 * command or file the CLI would not actually produce.
 */

export const DATABASES = ['none', 'mongodb', 'postgres', 'mysql'] as const;
export type Database = (typeof DATABASES)[number];

export const DATABASE_LABELS: Record<Database, string> = {
  none: 'None',
  mongodb: 'MongoDB',
  postgres: 'PostgreSQL',
  mysql: 'MySQL',
};

export const PACKAGE_MANAGERS = ['npm', 'pnpm'] as const;
export type PackageManager = (typeof PACKAGE_MANAGERS)[number];

export type BuilderOptions = {
  name: string;
  database: Database;
  auth: boolean;
  tests: boolean;
  git: boolean;
  install: boolean;
  packageManager: PackageManager;
};

/** A rich starting point for the builder; every value is a real CLI choice. */
export const DEFAULT_OPTIONS: BuilderOptions = {
  name: 'my-api',
  database: 'postgres',
  auth: true,
  tests: true,
  git: true,
  install: true,
  packageManager: 'npm',
};

/**
 * Same bounds and message as `validateProjectName` in the CLI.
 * Returns `undefined` when the name is valid.
 */
export const validateProjectName = (name: string): string | undefined => {
  if (name.length < 1 || name.length > 214) {
    return 'Project name must be between 1 and 214 characters.';
  }
  if (!/^[a-z0-9][a-z0-9._-]*$/.test(name)) {
    return 'Project name can only use lowercase letters, digits, "-", "_" and ".", and must start with a letter or digit.';
  }
  return undefined;
};

/**
 * The CLI only asks about JWT auth when a database is selected, and auth can
 * never be on with `none`. Picking a database after `none` turns auth back on,
 * just like answering the auth prompt with the default "Yes".
 */
export const withDatabase = (options: BuilderOptions, database: Database): BuilderOptions => {
  if (database === options.database) return options;
  const auth = database === 'none' ? false : options.database === 'none' ? true : options.auth;
  return { ...options, database, auth };
};

export const hasDatabase = (options: BuilderOptions): boolean => options.database !== 'none';

export const hasAuth = (options: BuilderOptions): boolean => options.auth && hasDatabase(options);

const databaseNameFor = (name: string): string => name.replace(/[^a-z0-9_]/g, '_');

/** The Docker commands from the generated README for a project name. */
export const getDockerSetup = (
  database: Exclude<Database, 'none'>,
  projectName: string
): { title: string; note: string; commands: string[] } => {
  const container = `${projectName}-${database}`;
  const databaseName = databaseNameFor(projectName);

  if (database === 'mongodb') {
    return {
      title: 'MongoDB 8',
      note: 'It creates the database on the first write.',
      commands: [`docker run --name ${container} -p 27017:27017 -d mongo:8`],
    };
  }

  if (database === 'postgres') {
    return {
      title: 'PostgreSQL 17',
      note: 'Wait a few seconds for PostgreSQL to start, then create the database.',
      commands: [
        `docker run --name ${container} -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:17`,
        `docker exec ${container} createdb -U postgres ${databaseName}`,
      ],
    };
  }

  return {
    title: 'MySQL 8.4',
    note: 'Wait about half a minute for MySQL to start, then create the database.',
    commands: [
      `docker run --name ${container} -e MYSQL_ROOT_PASSWORD=root -p 3306:3306 -d mysql:8.4`,
      `docker exec ${container} mysqladmin -uroot -proot create ${databaseName}`,
    ],
  };
};

/**
 * Builds the non-interactive command for the chosen options.
 *
 * `--yes` makes the command runnable as-is. Only options that differ from the
 * `--yes` defaults are added as flags; for example JWT auth is on by default
 * whenever `--db` is set, so `--auth` is never needed, only `--no-auth`.
 */
export const buildCommand = (options: BuilderOptions): string => {
  const runner = options.packageManager === 'pnpm' ? 'pnpm dlx' : 'npx';
  const name = options.name.trim() === '' ? '<project-name>' : options.name;
  const args = ['express-beginner-starter', 'create', name, '--yes'];

  if (options.database !== 'none') {
    args.push('--db', options.database);
    if (!options.auth) args.push('--no-auth');
  }
  if (!options.tests) args.push('--no-tests');
  if (!options.git) args.push('--no-git');
  if (!options.install) args.push('--no-install');

  return [runner, ...args].join(' ');
};

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';
export type RouteGroup = 'base' | 'samples' | 'auth';
export type RouteNeed = 'Always' | 'A database' | 'JWT auth';

export type RouteDefinition = {
  method: HttpMethod;
  path: string;
  needs: RouteNeed;
  description: string;
  group: RouteGroup;
};

/** Every route the generated project can expose. */
export const ROUTES: readonly RouteDefinition[] = [
  {
    method: 'GET',
    path: '/api/health',
    needs: 'Always',
    description: 'Returns { "status": "ok" }',
    group: 'base',
  },
  {
    method: 'GET',
    path: '/api/samples',
    needs: 'A database',
    description: 'Lists the samples',
    group: 'samples',
  },
  {
    method: 'POST',
    path: '/api/samples',
    needs: 'A database',
    description: 'Creates a sample from { "name": "..." }',
    group: 'samples',
  },
  {
    method: 'GET',
    path: '/api/samples/:id',
    needs: 'A database',
    description: 'Returns one sample',
    group: 'samples',
  },
  {
    method: 'PUT',
    path: '/api/samples/:id',
    needs: 'A database',
    description: 'Renames a sample',
    group: 'samples',
  },
  {
    method: 'DELETE',
    path: '/api/samples/:id',
    needs: 'A database',
    description: 'Deletes a sample',
    group: 'samples',
  },
  {
    method: 'POST',
    path: '/api/auth/register',
    needs: 'JWT auth',
    description: 'Creates a user from { "email", "password" }',
    group: 'auth',
  },
  {
    method: 'POST',
    path: '/api/auth/login',
    needs: 'JWT auth',
    description: 'Returns { "token" }',
    group: 'auth',
  },
  {
    method: 'GET',
    path: '/api/auth/me',
    needs: 'JWT auth',
    description: 'Returns the user who owns the token',
    group: 'auth',
  },
];

export const getRoutes = (options: BuilderOptions): RouteDefinition[] =>
  ROUTES.filter((route) => {
    if (route.group === 'base') return true;
    if (route.group === 'samples') return hasDatabase(options);
    return hasAuth(options);
  });

export type PackageLists = {
  dependencies: string[];
  devDependencies: string[];
};

/** Dependency names in the same alphabetical order as the generated package.json. */
export const getPackages = (options: BuilderOptions): PackageLists => {
  const dependencies = ['cors', 'dotenv', 'express', 'helmet', 'morgan'];
  if (options.database === 'mongodb') dependencies.push('mongoose');
  if (options.database === 'postgres') dependencies.push('sequelize', 'pg', 'pg-hstore');
  if (options.database === 'mysql') dependencies.push('sequelize', 'mysql2');
  if (hasAuth(options)) dependencies.push('jsonwebtoken', 'bcryptjs');

  const devDependencies = ['@eslint/js', 'eslint', 'globals', 'prettier'];
  if (options.tests) devDependencies.push('vitest', 'supertest');

  return {
    dependencies: dependencies.sort(),
    devDependencies: devDependencies.sort(),
  };
};

const BASE_FILE_COUNT = 15; // 7 base + 2 env + 4 tooling + package.json + README.md
const DATABASE_FILE_COUNT = 4;
const AUTH_FILE_COUNT = 4;
const TEST_FILE_COUNT = 1;

/** Number of files `createProject` reports after writing the project. */
export const getFileCount = (options: BuilderOptions): number => {
  const sqlDatabase = options.database === 'postgres' || options.database === 'mysql';
  return (
    BASE_FILE_COUNT +
    (hasDatabase(options) ? DATABASE_FILE_COUNT : 0) +
    (hasAuth(options) ? AUTH_FILE_COUNT : 0) +
    (options.tests ? TEST_FILE_COUNT : 0) +
    (options.packageManager === 'pnpm' && sqlDatabase ? 1 : 0)
  );
};

type TreeNode = { name: string; children?: TreeNode[] };

/** Renders the generated project tree for the current options. */
export const getProjectTree = (options: BuilderOptions): string => {
  const isDatabase = hasDatabase(options);
  const isAuth = hasAuth(options);
  const isSqlPnpm =
    options.packageManager === 'pnpm' &&
    (options.database === 'postgres' || options.database === 'mysql');
  const rootName = options.name.trim() === '' ? 'my-api' : options.name;

  const tree: TreeNode[] = [
    {
      name: 'src/',
      children: [
        { name: 'server.js' },
        { name: 'app.js' },
        {
          name: 'config/',
          children: [
            { name: 'env.js' },
            ...(isDatabase ? [{ name: 'database.js' }] : []),
          ],
        },
        {
          name: 'controllers/',
          children: [
            { name: 'health.controller.js' },
            ...(isDatabase ? [{ name: 'samples.controller.js' }] : []),
            ...(isAuth ? [{ name: 'auth.controller.js' }] : []),
          ],
        },
        {
          name: 'middleware/',
          children: [
            { name: 'not-found.js' },
            { name: 'error-handler.js' },
            ...(isAuth ? [{ name: 'require-auth.js' }] : []),
          ],
        },
        ...(isDatabase
          ? [
              {
                name: 'models/',
                children: [
                  { name: 'sample.model.js' },
                  ...(isAuth ? [{ name: 'user.model.js' }] : []),
                ],
              } satisfies TreeNode,
            ]
          : []),
        {
          name: 'routes/',
          children: [
            { name: 'index.js' },
            ...(isDatabase ? [{ name: 'samples.routes.js' }] : []),
            ...(isAuth ? [{ name: 'auth.routes.js' }] : []),
          ],
        },
      ],
    },
    ...(options.tests
      ? [{ name: 'tests/', children: [{ name: 'app.test.js' }] } satisfies TreeNode]
      : []),
    { name: '.env' },
    { name: '.env.example' },
    { name: '.gitignore' },
    { name: '.prettierrc' },
    { name: '.prettierignore' },
    { name: 'eslint.config.js' },
    ...(isSqlPnpm ? [{ name: 'pnpm-workspace.yaml' }] : []),
    { name: 'package.json' },
    { name: 'README.md' },
  ];

  const lines = [`${rootName}/`];
  const walk = (nodes: TreeNode[], prefix: string): void => {
    nodes.forEach((node, index) => {
      const last = index === nodes.length - 1;
      lines.push(`${prefix}${last ? '└── ' : '├── '}${node.name}`);
      if (node.children) walk(node.children, `${prefix}${last ? '    ' : '│   '}`);
    });
  };
  walk(tree, '');

  return lines.join('\n');
};

/** Everything the builder's live "What's included" panel shows. */
export const getIncluded = (options: BuilderOptions) => {
  const packages = getPackages(options);
  return {
    routes: getRoutes(options),
    fileCount: getFileCount(options),
    packages: {
      ...packages,
      total: packages.dependencies.length + packages.devDependencies.length,
    },
  };
};
