import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { type CommandResult, type CommandRunner, initGitRepo } from '../src/git.js';

const fake =
  (answers: Record<string, Partial<CommandResult>>): CommandRunner =>
  (command, args) => {
    const key = `${command} ${args[0]}`;
    return { ok: key !== 'git rev-parse', notFound: false, stderr: '', ...answers[key] };
  };

let cwd: string;
let dir: string;

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), 'ebs-git-'));
  dir = join(cwd, 'app');
  mkdirSync(dir);
  writeFileSync(join(dir, 'a.txt'), 'a');
});
afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(cwd, { recursive: true, force: true });
});

it('skips when git is missing', () => {
  const run = fake({ 'git --version': { ok: false, notFound: true } });
  expect(initGitRepo(dir, run)).toEqual({
    status: 'skipped',
    reason: expect.stringContaining('git'),
  });
});

it('skips inside an existing repo', () => {
  expect(initGitRepo(dir, fake({ 'git rev-parse': { ok: true } })).status).toBe('skipped');
});

it('keeps the repo when commit fails', () => {
  const run = fake({ 'git commit': { ok: false, stderr: 'Please tell me who you are' } });
  expect(initGitRepo(dir, run)).toEqual({
    status: 'initialized-without-commit',
    reason: expect.stringContaining('user.name'),
  });
});

it('commits for real', () => {
  for (const role of ['AUTHOR', 'COMMITTER']) {
    vi.stubEnv(`GIT_${role}_NAME`, 'Test');
    vi.stubEnv(`GIT_${role}_EMAIL`, 'test@example.com');
  }
  expect(initGitRepo(dir).status).toBe('committed');
  const log = spawnSync('git', ['log', '--format=%s'], { cwd: dir, encoding: 'utf8' }).stdout;
  expect(log).toContain('Initial commit from express-beginner-starter');
});
