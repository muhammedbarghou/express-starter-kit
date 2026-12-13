import type { ProjectOptions } from '../options.js';
import type { GeneratedFile } from '../render.js';
import { SEQUELIZE_OVERRIDES, VERSIONS } from './versions.js';

type PackageName = keyof typeof VERSIONS;

const withVersions = (names: PackageName[]): Record<string, string> =>
  Object.fromEntries(names.sort().map((name) => [name, VERSIONS[name]]));

export const renderPackageJson = ({
  name,
  database,
  auth,
  tests,
}: ProjectOptions): GeneratedFile => {
  const dependencies: PackageName[] = ['express', 'dotenv', 'helmet', 'cors', 'morgan'];
  if (database === 'mongodb') dependencies.push('mongoose');
  if (database === 'postgres') dependencies.push('sequelize', 'pg', 'pg-hstore');
  if (database === 'mysql') dependencies.push('sequelize', 'mysql2');
  if (auth) dependencies.push('jsonwebtoken', 'bcryptjs');
  const devDependencies: PackageName[] = ['eslint', '@eslint/js', 'globals', 'prettier'];
  if (tests) devDependencies.push('vitest', 'supertest');

  const content = {
    name,
    version: '1.0.0',
    private: true,
    type: 'module',
    engines: { node: '^22.22.2 || ^24.15.0 || >=26.0.0' },
    scripts: {
      dev: 'node --watch src/server.js',
      start: 'node src/server.js',
      lint: 'eslint .',
      format: 'prettier --write .',
      ...(tests && { test: 'vitest run', 'test:watch': 'vitest' }),
    },
    dependencies: withVersions(dependencies),
    devDependencies: withVersions(devDependencies),
    ...(dependencies.includes('sequelize') && { overrides: SEQUELIZE_OVERRIDES }),
  };
  return { path: 'package.json', content: `${JSON.stringify(content, null, 2)}\n` };
};
