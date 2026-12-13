import { expect, it } from 'vitest';
import type { Database } from '../src/options.js';
import { renderProject } from '../src/render.js';
import { deps as depsOf, fileContent, minimal, paths, S } from './helpers/project.js';

const read = (database: Database, path: string): string =>
  fileContent(renderProject({ ...minimal, database }, S), path);
const env = (database: Database): string => read(database, '.env');
const cfg = (database: Database): string => read(database, 'src/config/database.js');
const server = (database: Database): string => read(database, 'src/server.js');
const deps = (database: Database): string[] => depsOf({ ...minimal, database });
const keysOf = (content: string): string[] =>
  content
    .trim()
    .split('\n')
    .map((line) => line.split('=')[0] ?? '');
const envKeys = (database: Database): string[] => {
  const keys = keysOf(read(database, '.env.example'));
  expect(keysOf(env(database))).toEqual(keys);
  return keys;
};

it.each(['mongodb', 'postgres', 'mysql'] as const)('%s adds its files', (database) => {
  expect(paths({ ...minimal, database })).toEqual(
    expect.arrayContaining([
      'src/config/database.js',
      'src/models/sample.model.js',
      'src/controllers/samples.controller.js',
      'src/routes/samples.routes.js',
    ])
  );
});

it('env keys match the spec per database', () => {
  const sqlKeys = ['NODE_ENV', 'PORT', 'DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
  expect(envKeys('mongodb')).toEqual(['NODE_ENV', 'PORT', 'MONGODB_URI']);
  expect(envKeys('postgres')).toEqual(sqlKeys);
  expect(envKeys('mysql')).toEqual(sqlKeys);
});

it('uses project-derived db names', () => {
  expect(env('postgres')).toContain('DB_NAME=demo_app');
  expect(env('mongodb')).toContain('MONGODB_URI=mongodb://127.0.0.1:27017/demo_app');
});

it('mysql defaults', () => {
  expect(env('mysql')).toContain('DB_PORT=3306');
  expect(env('mysql')).toContain('DB_USER=root');
});

it('sequelize dialect matches', () => {
  expect(cfg('postgres')).toContain("dialect: 'postgres'");
  expect(cfg('mysql')).toContain("dialect: 'mysql'");
});

it('deps per database', () => {
  expect(deps('mongodb')).toContain('mongoose');
  expect(deps('postgres')).toEqual(expect.arrayContaining(['sequelize', 'pg', 'pg-hstore']));
  expect(deps('mysql')).toEqual(expect.arrayContaining(['sequelize', 'mysql2']));
  expect(deps('mysql')).not.toContain('pg');
});

it('SQL projects override the vulnerable uuid that sequelize 6 asks for', () => {
  const overrides = (database: Database): unknown =>
    JSON.parse(read(database, 'package.json')).overrides;
  expect(overrides('postgres')).toEqual({ uuid: '^11.1.1' });
  expect(overrides('mysql')).toEqual({ uuid: '^11.1.1' });
  expect(overrides('mongodb')).toBeUndefined();
  expect(overrides('none')).toBeUndefined();
});

it('server connects only with a database', () => {
  expect(server('none')).not.toContain('connectDatabase');
  expect(server('postgres')).toContain('await connectDatabase()');
});

it('mysql accepts the server key without TLS on local connections only', () => {
  expect(cfg('mysql')).toContain(
    "allowPublicKeyRetrieval: ['127.0.0.1', 'localhost'].includes(DB_HOST)"
  );
  expect(cfg('postgres')).not.toContain('allowPublicKeyRetrieval');
});
