import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));

const packedFiles = (): string[] => {
  const { stdout } = spawnSync('npm', ['pack', '--dry-run', '--json'], {
    encoding: 'utf8',
    shell: process.platform === 'win32',
  });
  const [tarball] = Object.values<{ files: { path: string }[] }>(JSON.parse(stdout));
  return tarball?.files.map((file) => file.path) ?? [];
};

it('declares a valid package', () => {
  expect(pkg.version).toBe('2.0.0');
  expect(pkg.bin).toEqual({ 'express-beginner-starter': './dist/bin.js' });
  expect(pkg.files).toEqual(['dist']);
  expect(pkg.main).toBeUndefined();
  expect(pkg.engines.node).toBe('^22.22.2 || ^24.15.0 || >=26.0.0');
  expect(Object.keys(pkg.dependencies).sort()).toEqual(['@inquirer/prompts', 'commander']);
  expect(pkg.scripts['check:package']).toBe('publint && npm pack --dry-run');
});

it('packs only built files', () => {
  const files = packedFiles();
  const unexpected = files.filter(
    (file) => !/^(package\.json|README\.md|LICENSE|CHANGELOG\.md|dist\/.+)$/.test(file)
  );
  expect(unexpected).toEqual([]);
  expect(files).toContain('dist/bin.js');
}, 30_000);

it('bin keeps its shebang', () => {
  expect(readFileSync('dist/bin.js', 'utf8').startsWith('#!/usr/bin/env node')).toBe(true);
});
