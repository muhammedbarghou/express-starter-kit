import type { Database, PackageManager } from '@/lib/command';

export const SITE = {
  name: 'express-beginner-starter',
  version: '2.2.0',
  author: 'Barghou Mohamed',
  github: 'https://github.com/muhammedbarghou/express-starter-kit',
  npm: 'https://www.npmjs.com/package/express-beginner-starter',
  issues: 'https://github.com/muhammedbarghou/express-starter-kit/issues',
  license: 'https://github.com/muhammedbarghou/express-starter-kit/blob/main/LICENSE',
  licenseName: 'MPL-2.0',
  nodeRange: '^22.22.2 || ^24.15.0 || >=26.0.0',
} as const;

export const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'Builder', href: '#builder' },
  { label: 'What you get', href: '#what-you-get' },
  { label: 'Quick start', href: '#quick-start' },
  { label: 'FAQ', href: '#faq' },
] as const;

export type AccentTone = 'green' | 'yellow' | 'sky';

export type Feature = {
  title: string;
  description: string;
  icon: 'zap' | 'database' | 'key' | 'flask' | 'wrench' | 'package';
  tone: AccentTone;
  detail: string;
};

export const FEATURES: readonly Feature[] = [
  {
    title: 'Zero-config start',
    description:
      'Run npm run dev and hit /api/health. Express 5, JSON errors, helmet, cors and request logging are already wired together.',
    icon: 'zap',
    tone: 'green',
    detail: 'Live in one command',
  },
  {
    title: 'Database options',
    description:
      'Stay database-free, or add MongoDB with Mongoose, PostgreSQL or MySQL with Sequelize. One flag is all it takes.',
    icon: 'database',
    tone: 'yellow',
    detail: 'MongoDB · PostgreSQL · MySQL',
  },
  {
    title: 'JWT auth',
    description:
      'Register, login and /me routes with bcrypt password hashing, plus ready-made middleware to protect your own routes.',
    icon: 'key',
    tone: 'sky',
    detail: 'bcryptjs + jsonwebtoken',
  },
  {
    title: 'Vitest tests',
    description:
      'Health, 404, bad JSON and auth guard tests ship with the project. They run fast and never touch a database.',
    icon: 'flask',
    tone: 'green',
    detail: 'Vitest + Supertest',
  },
  {
    title: 'Clean tooling',
    description:
      'ESLint, Prettier, dotenv and .env.example are configured. The app itself is plain JavaScript ES modules you can read top to bottom.',
    icon: 'wrench',
    tone: 'yellow',
    detail: 'ESLint · Prettier · dotenv',
  },
  {
    title: 'npm and pnpm',
    description:
      'Start the CLI with npx or pnpm dlx. It installs with the same package manager and writes matching commands into the generated README.',
    icon: 'package',
    tone: 'sky',
    detail: 'Detected automatically',
  },
];

export type ScriptInfo = {
  id: string;
  command: (packageManager: PackageManager) => string;
  description: string;
  requiresTests?: boolean;
};

/** Mirrors the scripts table in the generated README. */
export const SCRIPTS: readonly ScriptInfo[] = [
  {
    id: 'dev',
    command: (pm) => `${pm} run dev`,
    description: 'Starts the server and restarts it when a file changes',
  },
  {
    id: 'start',
    command: (pm) => `${pm} start`,
    description: 'Starts the server',
  },
  {
    id: 'lint',
    command: (pm) => `${pm} run lint`,
    description: 'Checks the code with ESLint',
  },
  {
    id: 'format',
    command: (pm) => `${pm} run format`,
    description: 'Formats the code with Prettier',
  },
  {
    id: 'test',
    command: (pm) => `${pm} test`,
    description: 'Runs the tests once',
    requiresTests: true,
  },
  {
    id: 'test:watch',
    command: (pm) => `${pm} run test:watch`,
    description: 'Runs the tests again when a file changes',
    requiresTests: true,
  },
];

/** Versions copied from the generator templates (src/templates/versions.ts). */
export const PACKAGE_VERSIONS: Readonly<Record<string, string>> = {
  '@eslint/js': '^10.0.1',
  bcryptjs: '^3.0.3',
  cors: '^2.8.6',
  dotenv: '^18.0.10',
  eslint: '^10.17.0',
  express: '^5.3.0',
  globals: '^17.15.0',
  helmet: '^9.0.0',
  jsonwebtoken: '^9.0.3',
  mongoose: '^9.13.4',
  morgan: '^1.12.1',
  mysql2: '^3.26.6',
  pg: '^8.23.1',
  'pg-hstore': '^2.3.4',
  prettier: '^3.10.2',
  sequelize: '^6.37.8',
  supertest: '^7.3.2',
  vitest: '^5.1.2',
};

export type DatabaseDetail = {
  id: Exclude<Database, 'none'>;
  name: string;
  tagline: string;
  description: string;
  driver: string;
  packages: string[];
  env: { key: string; value: string }[];
  image: string;
  port: number;
  tone: AccentTone;
  points: string[];
};

export const DATABASE_DETAILS: readonly DatabaseDetail[] = [
  {
    id: 'mongodb',
    name: 'MongoDB',
    tagline: 'Documents, without the ceremony.',
    description:
      'One connection string, Mongoose models and a database that appears on the first write. A good fit while your data shape is still moving.',
    driver: 'Mongoose',
    packages: ['mongoose'],
    env: [{ key: 'MONGODB_URI', value: 'mongodb://127.0.0.1:27017/my_api' }],
    image: 'mongo:8',
    port: 27017,
    tone: 'green',
    points: [
      'mongoose.connect() with a 5-second server selection timeout',
      'Sample model with timestamps and an id virtual in JSON responses',
      'ObjectId-safe lookup helper behind GET, PUT and DELETE',
    ],
  },
  {
    id: 'postgres',
    name: 'PostgreSQL',
    tagline: 'The reliable default.',
    description:
      'Sequelize with the pg driver, sensible local defaults and tables created on first start. Everything you need to build a real API.',
    driver: 'Sequelize + pg',
    packages: ['sequelize', 'pg', 'pg-hstore'],
    env: [
      { key: 'DB_HOST', value: '127.0.0.1' },
      { key: 'DB_PORT', value: '5432' },
      { key: 'DB_NAME', value: 'my_api' },
      { key: 'DB_USER', value: 'postgres' },
      { key: 'DB_PASSWORD', value: 'postgres' },
    ],
    image: 'postgres:17',
    port: 5432,
    tone: 'yellow',
    points: [
      'sequelize.authenticate() checks the connection before listening',
      'sequelize.sync() creates missing tables, never alters existing ones',
      'Sample and User models with a TEXT name and a unique email',
      'Numeric-id validation before every lookup',
    ],
  },
  {
    id: 'mysql',
    name: 'MySQL',
    tagline: 'Familiar SQL, MySQL flavoured.',
    description:
      'The same Sequelize setup as PostgreSQL with the mysql2 driver. Local logins work out of the box, and production TLS is one option away.',
    driver: 'Sequelize + mysql2',
    packages: ['sequelize', 'mysql2'],
    env: [
      { key: 'DB_HOST', value: '127.0.0.1' },
      { key: 'DB_PORT', value: '3306' },
      { key: 'DB_NAME', value: 'my_api' },
      { key: 'DB_USER', value: 'root' },
      { key: 'DB_PASSWORD', value: 'root' },
    ],
    image: 'mysql:8.4',
    port: 3306,
    tone: 'sky',
    points: [
      'Same Sequelize models and sync() flow as PostgreSQL',
      'allowPublicKeyRetrieval enabled for localhost logins only',
      'mysql2 driver, with a matching pnpm override for uuid',
      'The README reminds you MySQL needs about half a minute to start',
    ],
  },
];

export type AuthStep = {
  id: string;
  title: string;
  description: string;
  code: string;
  response: string;
  status: string;
};

export const AUTH_FLOW: readonly AuthStep[] = [
  {
    id: 'register',
    title: 'Register',
    description:
      'Trimmed, lowercased email and a password of at least 8 characters. The password is hashed with bcrypt before it reaches the database.',
    code: `curl -X POST http://localhost:3000/api/auth/register \\
  -H "Content-Type: application/json" \\
  -d '{"email":"ada@example.com",
       "password":"correct-horse"}'`,
    response: '{"id":"665f1c2a9b3e4d0012a4b6c7","email":"ada@example.com"}',
    status: '201 Created',
  },
  {
    id: 'login',
    title: 'Log in',
    description:
      'A matching email and password return a signed JWT. The token expires after JWT_EXPIRES_IN, which defaults to 1d.',
    code: `curl -X POST http://localhost:3000/api/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{"email":"ada@example.com",
       "password":"correct-horse"}'`,
    response: '{"token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."}',
    status: '200 OK',
  },
  {
    id: 'me',
    title: 'Call /me',
    description:
      'Send the token as a Bearer token. requireAuth verifies it, sets req.userId and rejects missing or invalid tokens with 401.',
    code: `curl http://localhost:3000/api/auth/me \\
  -H "Authorization: Bearer <token>"`,
    response: '{"id":"665f1c2a9b3e4d0012a4b6c7","email":"ada@example.com"}',
    status: '200 OK',
  },
];

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
};

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'node-version',
    question: 'Which Node version do I need?',
    answer:
      'Node.js `^22.22.2`, `^24.15.0` or `>=26.0.0`. The CLI declares that range in its `engines` field, and every generated `package.json` copies it, so your package manager warns you early if the runtime is too old.',
  },
  {
    id: 'pnpm',
    question: 'Can I use pnpm instead of npm?',
    answer:
      'Yes. Run `pnpm dlx express-beginner-starter create my-api` and the CLI detects pnpm, installs with it, and writes pnpm commands into the generated README. For PostgreSQL and MySQL it also adds a `pnpm-workspace.yaml` with the `uuid` override that pnpm needs.',
  },
  {
    id: 'docker',
    question: 'Do I need Docker to run a database?',
    answer:
      'No. Docker is only a convenient way to start MongoDB, PostgreSQL or MySQL locally. The generated README includes ready-to-run `docker run` commands, but any reachable database works as long as the values in `.env` match it.',
  },
  {
    id: 'auth-database',
    question: 'Does JWT auth work without a database?',
    answer:
      'No. Users live in the selected database, so JWT auth needs MongoDB, PostgreSQL or MySQL. The CLI stops with `JWT auth needs a database. Pick one with --db.` when you combine `--auth` with `--db none`, and the builder turns auth off whenever the database is None.',
  },
  {
    id: 'sync',
    question: 'What does sequelize.sync() do? Do I need migrations?',
    answer:
      'On startup, SQL projects call `sequelize.authenticate()` and then `sequelize.sync()`. That creates missing tables so a fresh local database just works, but it never changes a table that already exists. Once a table holds real data, use migrations for schema changes.',
  },
  {
    id: 'tests',
    question: 'Can the generated tests run without a database?',
    answer:
      'Yes. With `--tests`, Vitest and Supertest check `/api/health`, a 404 response and malformed JSON. With auth they also check that `/api/auth/me` returns 401 without a token. None of them connect to a database, so `npm test` works anywhere.',
  },
  {
    id: 'exit-codes',
    question: 'What do the CLI exit codes mean?',
    answer:
      '`0` means the project was created successfully. `1` means a step failed, such as an unknown flag, a failed install or a refused git command; the CLI prints what went wrong. `130` means you cancelled with Ctrl+C. If only the install fails, the project files are still there and the CLI tells you which command to rerun.',
  },
];
