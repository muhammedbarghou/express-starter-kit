import { type Database, type ProjectOptions, toDatabaseName } from '../options.js';
import type { GeneratedFile } from '../render.js';

/** Pads the cells the way Prettier does, so the generated README passes `prettier --check`. */
const table = (header: string[], rows: string[][]): string => {
  const widths = header.map((_, column) =>
    Math.max(...[header, ...rows].map((row) => (row[column] ?? '').length))
  );
  const line = (cells: string[]): string =>
    `| ${cells.map((cell, column) => cell.padEnd(widths[column] ?? 0)).join(' | ')} |`;
  const separator = widths.map((width) => '-'.repeat(width));
  return [header, separator, ...rows].map(line).join('\n');
};

const code = (...lines: string[]): string => ['```bash', ...lines, '```'].join('\n');

const DATABASE_LABELS: Record<Exclude<Database, 'none'>, string> = {
  mongodb: 'MongoDB with Mongoose',
  postgres: 'PostgreSQL with Sequelize',
  mysql: 'MySQL with Sequelize',
};

const databaseSection = ({ name, database }: ProjectOptions): string[] => {
  if (database === 'none') return [];
  const container = `${name}-${database}`;
  const databaseName = toDatabaseName(name);
  const setup = {
    mongodb: [
      'With Docker installed, start MongoDB. It creates the database on the first write.',
      code(`docker run --name ${container} -p 27017:27017 -d mongo:8`),
    ],
    postgres: [
      'With Docker installed, start PostgreSQL, wait a few seconds, then create the database:',
      code(
        `docker run --name ${container} -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:17`,
        `docker exec ${container} createdb -U postgres ${databaseName}`
      ),
    ],
    mysql: [
      'With Docker installed, start MySQL, wait about half a minute, then create the database:',
      code(
        `docker run --name ${container} -e MYSQL_ROOT_PASSWORD=root -p 3306:3306 -d mysql:8.4`,
        `docker exec ${container} mysqladmin -uroot -proot create ${databaseName}`
      ),
    ],
  }[database];
  return [
    '## Start the database',
    ...setup,
    'The server needs the database: it exits with an error if it cannot connect. The connection settings are in `.env`.',
  ];
};

const routesTable = ({ database, auth }: ProjectOptions): string =>
  table(
    ['Method', 'Route', 'What it does'],
    [
      ['GET', '`/api/health`', 'Returns `{ "status": "ok" }`'],
      ...(database === 'none'
        ? []
        : [
            ['GET', '`/api/samples`', 'Lists the samples'],
            ['POST', '`/api/samples`', 'Creates a sample from `{ "name": "..." }`'],
            ['GET', '`/api/samples/:id`', 'Returns one sample'],
            ['PUT', '`/api/samples/:id`', 'Renames a sample'],
            ['DELETE', '`/api/samples/:id`', 'Deletes a sample'],
          ]),
      ...(auth
        ? [
            ['POST', '`/api/auth/register`', 'Creates a user from `{ "email", "password" }`'],
            ['POST', '`/api/auth/login`', 'Returns `{ "token" }`'],
            ['GET', '`/api/auth/me`', 'Returns the user who owns the token'],
          ]
        : []),
    ]
  );

const scriptsTable = ({ tests, packageManager }: ProjectOptions): string =>
  table(
    ['Command', 'What it does'],
    [
      [`\`${packageManager} run dev\``, 'Starts the server and restarts it when a file changes'],
      [`\`${packageManager} start\``, 'Starts the server'],
      [`\`${packageManager} run lint\``, 'Checks the code with ESLint'],
      [`\`${packageManager} run format\``, 'Formats the code with Prettier'],
      ...(tests
        ? [
            [`\`${packageManager} test\``, 'Runs the tests once'],
            [`\`${packageManager} run test:watch\``, 'Runs the tests again when a file changes'],
          ]
        : []),
    ]
  );

export const renderReadme = (options: ProjectOptions): GeneratedFile => {
  const features = ['An Express 5 API with helmet, cors and request logging'];
  if (options.database !== 'none') features.push(DATABASE_LABELS[options.database]);
  if (options.auth) features.push('JWT register, login and current-user routes');
  if (options.tests) features.push('Tests with Vitest and Supertest, in `tests/`');

  const sections = [
    `# ${options.name}`,
    'Generated with [express-beginner-starter](https://www.npmjs.com/package/express-beginner-starter).',
    '## What you got',
    features.map((feature) => `- ${feature}`).join('\n'),
    ...databaseSection(options),
    '## Run it',
    code(`${options.packageManager} install`, `${options.packageManager} run dev`),
    'Then open http://localhost:3000/api/health. Settings such as the port live in `.env`. When you add a variable, list it in `.env.example` too.',
    'Git ignores `.env`, so a fresh clone of this project does not have one. Create it from the example:',
    code('cp .env.example .env'),
    ...(options.auth
      ? [
          'Then set `JWT_SECRET` in it to a long random value. Anyone who knows the secret can log in as any user. This command prints one:',
          code(`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`),
        ]
      : []),
    '## Routes',
    routesTable(options),
    ...(options.auth
      ? [
          'Send the token as `Authorization: Bearer <token>`. To protect a route, put `requireAuth` before its controller.',
        ]
      : []),
    '## Scripts',
    scriptsTable(options),
  ];
  return { path: 'README.md', content: `${sections.join('\n\n')}\n` };
};
