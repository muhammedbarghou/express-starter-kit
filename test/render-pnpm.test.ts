import { expect, it } from 'vitest';
import { renderProject } from '../src/render.js';
import { allCombos, fileContent, paths, S } from './helpers/project.js';

const pnpmCombos = allCombos().map((options) => ({ ...options, packageManager: 'pnpm' }) as const);

it.each(pnpmCombos)('gives pnpm commands only: %o', (options) => {
  const readme = fileContent(renderProject(options, S), 'README.md');
  expect(readme).toContain('pnpm install');
  expect(readme).not.toMatch(/\bnpm (install|run|start|test)/);
});

it.each(pnpmCombos)('overrides uuid where pnpm reads it, for SQL only: %o', (options) => {
  const files = renderProject(options, S);
  if (options.database === 'postgres' || options.database === 'mysql') {
    expect(fileContent(files, 'pnpm-workspace.yaml')).toContain('overrides:\n  uuid: ^11.1.1\n');
  } else {
    expect(paths(options)).not.toContain('pnpm-workspace.yaml');
  }
});

it('keeps Prettier away from the lockfile, and npm projects free of pnpm files', () => {
  for (const options of pnpmCombos) {
    expect(fileContent(renderProject(options, S), '.prettierignore')).toBe('pnpm-lock.yaml\n');
  }
  for (const options of allCombos()) {
    const files = renderProject(options, S);
    expect(fileContent(files, '.prettierignore')).toBe('package-lock.json\n');
    expect(files.filter(({ path, content }) => (path + content).includes('pnpm'))).toEqual([]);
  }
});
