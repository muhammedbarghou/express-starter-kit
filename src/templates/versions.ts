export const VERSIONS = {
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
} as const;

// sequelize 6 asks for a uuid with a known vulnerability (GHSA-w5hq-g745-h8pq), and the fix npm
// suggests downgrades sequelize to a version the generated code can't use.
export const SEQUELIZE_OVERRIDES = { uuid: '^11.1.1' } as const;
