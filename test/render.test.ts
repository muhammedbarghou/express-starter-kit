import js from '@eslint/js';
import { Linter } from 'eslint';
import globals from 'globals';
import { check, getFileInfo } from 'prettier';
import { expect, it } from 'vitest';
import { renderProject } from '../src/render.js';
import {
  allCombos,
  fileContent,
  minimal,
  S,
  unresolvedImports,
  unusedDependencies,
} from './helpers/project.js';

const files = renderProject(minimal, S);

it('renders exactly the base files', () => {
  expect(files.map((file) => file.path).sort()).toEqual([
    '.env',
    '.env.example',
    '.gitignore',
    '.prettierignore',
    '.prettierrc',
    'README.md',
    'eslint.config.js',
    'package.json',
    'src/app.js',
    'src/config/env.js',
    'src/controllers/health.controller.js',
    'src/middleware/error-handler.js',
    'src/middleware/not-found.js',
    'src/routes/index.js',
    'src/server.js',
  ]);
});

it('writes a private package.json', () => {
  const p = JSON.parse(fileContent(files, 'package.json'));
  expect(p.name).toBe('demo-app');
  expect(p.private).toBe(true);
  expect(p.license).toBeUndefined();
  expect(p.engines.node).toBe('^22.22.2 || ^24.15.0 || >=26.0.0');
  expect(p.scripts).toEqual({
    dev: 'node --watch src/server.js',
    start: 'node src/server.js',
    lint: 'eslint .',
    format: 'prettier --write .',
  });
  expect(Object.keys(p.dependencies).sort()).toEqual([
    'cors',
    'dotenv',
    'express',
    'helmet',
    'morgan',
  ]);
  expect(Object.keys(p.devDependencies).sort()).toEqual([
    '@eslint/js',
    'eslint',
    'globals',
    'prettier',
  ]);
});

it('loads env before anything else', () => {
  expect(
    fileContent(files, 'src/server.js').trimStart().startsWith("import './config/env.js';")
  ).toBe(true);
});

it('handles a taken port with the fixed message', () => {
  expect(fileContent(files, 'src/server.js')).toContain(
    'is already in use. Set a different PORT in .env.'
  );
});

it('covers all 14 valid combinations', () => {
  expect(allCombos()).toHaveLength(14);
});

it.each(allCombos())('has no broken imports: %o', (options) => {
  expect(unresolvedImports(renderProject(options, S))).toEqual([]);
});

it.each(allCombos())('uses every dependency: %o', (options) => {
  expect(unusedDependencies(renderProject(options, S))).toEqual([]);
});

it.each(allCombos())('is formatted with its own Prettier config: %o', async (options) => {
  const rendered = renderProject(options, S);
  const config = JSON.parse(fileContent(rendered, '.prettierrc'));
  const unformatted: string[] = [];
  for (const { path, content } of rendered) {
    const { inferredParser } = await getFileInfo(path);
    if (inferredParser && !(await check(content, { ...config, filepath: path }))) {
      unformatted.push(path);
    }
  }
  expect(unformatted).toEqual([]);
});

it.each(allCombos())('lints cleanly: %o', (options) => {
  const problems = renderProject(options, S)
    .filter((file) => file.path.endsWith('.js'))
    .flatMap((file) =>
      new Linter().verify(file.content, [
        js.configs.recommended,
        {
          languageOptions: { globals: globals.node },
          rules: { 'no-unused-vars': ['error', { argsIgnorePattern: '^_' }] },
        },
      ])
    );
  expect(problems).toEqual([]);
});

it('helper catches a broken import', () => {
  expect(
    unresolvedImports([{ path: 'src/a.js', content: "import x from './missing.js';" }])
  ).toEqual(['src/a.js -> src/missing.js']);
});

it('helper catches an unused dependency', () => {
  const content = JSON.stringify({
    dependencies: { chalk: '1' },
    devDependencies: {},
    scripts: {},
  });
  expect(unusedDependencies([{ path: 'package.json', content }])).toEqual(['chalk']);
});
