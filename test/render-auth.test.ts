import { expect, it } from 'vitest';
import { renderProject } from '../src/render.js';
import { deps, fileContent, minimal, paths, S } from './helpers/project.js';

const withAuth = { ...minimal, database: 'postgres', auth: true } as const;

it('adds auth files', () => {
  expect(paths(withAuth)).toEqual(
    expect.arrayContaining([
      'src/models/user.model.js',
      'src/controllers/auth.controller.js',
      'src/routes/auth.routes.js',
      'src/middleware/require-auth.js',
    ])
  );
});

it('puts the injected secret in .env only', () => {
  const files = renderProject(withAuth, { jwtSecret: 'f'.repeat(64) });
  expect(fileContent(files, '.env')).toContain(`JWT_SECRET=${'f'.repeat(64)}`);
  expect(fileContent(files, '.env.example')).toContain('JWT_SECRET=change-me');
  expect(fileContent(files, '.env')).toContain('JWT_EXPIRES_IN=1d');
  const leaks = files.filter(({ path, content }) => path !== '.env' && content.includes('ffff'));
  expect(leaks).toEqual([]);
});

it('auth deps', () => {
  expect(deps(withAuth)).toEqual(expect.arrayContaining(['jsonwebtoken', 'bcryptjs']));
});

it('no auth files without auth', () => {
  expect(paths({ ...withAuth, auth: false }).some((path) => path.includes('auth'))).toBe(false);
});

it('README explains how to recreate .env after cloning', () => {
  const readme = (auth: boolean): string =>
    fileContent(renderProject({ ...withAuth, auth }, S), 'README.md');
  expect(readme(true)).toContain('cp .env.example .env');
  expect(readme(true)).toContain("randomBytes(32).toString('hex')");
  expect(readme(false)).toContain('cp .env.example .env');
  expect(readme(false)).not.toContain('JWT_SECRET');
});
