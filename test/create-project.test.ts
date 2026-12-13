import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { type CreateDeps, createProject } from '../src/create-project.js';
import type { GitResult } from '../src/git.js';
import { InstallError } from '../src/install.js';
import { UserError } from '../src/options.js';
import { minimal } from './helpers/project.js';

const opts = { ...minimal, git: true, install: true };
let cwd: string;
let calls: string[];
let messages: Record<'info' | 'success' | 'warn' | 'error', string[]>;
let deps: CreateDeps;

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), 'ebs-create-'));
  calls = [];
  messages = { info: [], success: [], warn: [], error: [] };
  deps = {
    cwd,
    generateSecret: () => '0'.repeat(64),
    install: async () => {
      calls.push('install');
    },
    git: () => {
      calls.push('git');
      return { status: 'committed' };
    },
    log: {
      info: (message) => messages.info.push(message),
      success: (message) => messages.success.push(message),
      warn: (message) => messages.warn.push(message),
      error: (message) => messages.error.push(message),
    },
  };
});
afterEach(() => rmSync(cwd, { recursive: true, force: true }));

it('writes, installs, then commits', async () => {
  const result = await createProject(opts, deps);
  expect(result).toEqual({ exitCode: 0, projectDir: join(cwd, 'demo-app') });
  expect(existsSync(join(cwd, 'demo-app/package.json'))).toBe(true);
  expect(calls).toEqual(['install', 'git']);
});

it('throws UserError for an existing target and runs nothing', async () => {
  mkdirSync(join(cwd, 'demo-app'));
  await expect(createProject(opts, deps)).rejects.toThrow(UserError);
  expect(calls).toEqual([]);
});

it('install failure keeps files, still runs git, exits 1', async () => {
  const install = vi.fn().mockRejectedValue(new InstallError('x'));
  const result = await createProject(opts, { ...deps, install });
  expect(result.exitCode).toBe(1);
  expect(existsSync(join(cwd, 'demo-app/src/app.js'))).toBe(true);
  expect(calls).toContain('git');
  expect(messages.error.join()).toContain(
    'Project created, but npm install failed. Run it yourself: cd demo-app && npm install'
  );
  expect(messages.success).toEqual([]);
});

it.each<GitResult>([
  { status: 'skipped', reason: 'git not found' },
  { status: 'initialized-without-commit', reason: 'git not found' },
])('git $status is a warning, not a failure', async (gitResult) => {
  const result = await createProject(opts, { ...deps, git: () => gitResult });
  expect(result.exitCode).toBe(0);
  expect(messages.warn.join()).toContain('git not found');
});

it('honours install:false and git:false', async () => {
  await createProject({ ...opts, install: false, git: false }, deps);
  expect(calls).toEqual([]);
});

it('mentions npm install in the next steps only when it was skipped', async () => {
  await createProject(opts, deps);
  expect(messages.info.join('\n')).toContain('npm run dev');
  expect(messages.info.join('\n')).not.toContain('npm install\n');
  messages.info.length = 0;
  await createProject({ ...opts, name: 'other', install: false }, deps);
  expect(messages.info.join('\n')).toContain('npm install\n');
});

it('passes the generated secret to .env', async () => {
  await createProject(
    { ...opts, database: 'mongodb', auth: true },
    { ...deps, generateSecret: () => 'a'.repeat(64) }
  );
  expect(readFileSync(join(cwd, 'demo-app/.env'), 'utf8')).toContain('a'.repeat(64));
});
