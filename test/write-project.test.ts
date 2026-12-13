import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { UserError } from '../src/options.js';
import { writeProject } from '../src/write-project.js';

const files = [{ path: 'src/a.js', content: 'x' }];
let cwd: string;
let target: string;

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), 'ebs-write-'));
  target = join(cwd, 'app');
});
afterEach(() => rmSync(cwd, { recursive: true, force: true }));

it('writes nested files', () => {
  writeProject(target, files);
  expect(readFileSync(join(target, 'src/a.js'), 'utf8')).toBe('x');
});

it('refuses an existing folder and leaves it alone', () => {
  mkdirSync(target);
  writeFileSync(join(target, 'keep'), '1');
  expect(() => writeProject(target, files)).toThrow(UserError);
  expect(readFileSync(join(target, 'keep'), 'utf8')).toBe('1');
});

it('refuses an existing file with the same name', () => {
  writeFileSync(target, 'mine');
  expect(() => writeProject(target, files)).toThrow(UserError);
  expect(readFileSync(target, 'utf8')).toBe('mine');
});

it('cleans up after a failed write', () => {
  expect(() =>
    writeProject(target, [
      { path: 'a', content: '' },
      { path: 'a/b', content: '' },
    ])
  ).toThrow();
  expect(existsSync(target)).toBe(false);
});
