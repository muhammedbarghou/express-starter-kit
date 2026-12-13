import { expect, it } from 'vitest';
import { renderProject } from '../src/render.js';
import { fileContent, minimal, pkg, S } from './helpers/project.js';

it('adds vitest + supertest and scripts', () => {
  const p = pkg({ ...minimal, tests: true });
  expect(Object.keys(p.devDependencies)).toEqual(expect.arrayContaining(['vitest', 'supertest']));
  expect(p.scripts.test).toBe('vitest run');
  expect(p.scripts['test:watch']).toBe('vitest');
});

it('generated test covers health, 404 and malformed JSON', () => {
  const content = fileContent(renderProject({ ...minimal, tests: true }, S), 'tests/app.test.js');
  for (const expected of ["from 'vitest'", "from 'supertest'", '/api/health', '404', '400']) {
    expect(content).toContain(expected);
  }
  expect(content).not.toContain('/api/auth/me');
});

it('generated test checks /api/auth/me only with auth', () => {
  const options = { ...minimal, database: 'mongodb', auth: true, tests: true } as const;
  expect(fileContent(renderProject(options, S), 'tests/app.test.js')).toContain('/api/auth/me');
});

it('no tests file when tests are off', () => {
  expect(renderProject(minimal, S).some((file) => file.path.startsWith('tests/'))).toBe(false);
});
