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
let shown: string[];
let deps: CreateDeps;

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), 'ebs-create-'));
  calls = [];
  shown = [];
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
    ui: {
      box: (lines, title) => shown.push(`[${title}] ${lines.join(' | ')}`),
      start: (text) => {
        shown.push(`start ${text}`);
        return () => shown.push('stop');
      },
      report: (tone, text) => shown.push(`${tone}: ${text}`),
      raw: (text) => shown.push(`raw ${text}`),
    },
  };
});
afterEach(() => rmSync(cwd, { recursive: true, force: true }));

it('writes, installs, then commits', async () => {
  const result = await createProject(opts, deps);
  expect(result).toEqual({ exitCode: 0, projectDir: join(cwd, 'demo-app') });
  expect(existsSync(join(cwd, 'demo-app/package.json'))).toBe(true);
  expect(calls).toEqual(['install', 'git']);
  expect(shown).toEqual([
    'success: Created 15 files',
    'start Installing dependencies…',
    'stop',
    expect.stringMatching(/^success: Installed dependencies \(\d+s\)$/),
    'start Creating the first commit…',
    'stop',
    'success: Created the first commit',
    '[Next steps] cd demo-app | npm run dev',
  ]);
});

it('throws UserError for an existing target and runs nothing', async () => {
  mkdirSync(join(cwd, 'demo-app'));
  await expect(createProject(opts, deps)).rejects.toThrow(UserError);
  expect(calls).toEqual([]);
});

it('install failure keeps files, still runs git, exits 1', async () => {
  const install = vi.fn().mockRejectedValue(new InstallError('x', 'npm error E404\n'));
  const result = await createProject(opts, { ...deps, install });
  expect(result.exitCode).toBe(1);
  expect(existsSync(join(cwd, 'demo-app/src/app.js'))).toBe(true);
  expect(calls).toContain('git');
  expect(shown.slice(2, 5)).toEqual(['stop', 'error: npm install failed', 'raw npm error E404\n']);
  expect(shown.at(-1)).toBe(
    'error: Project created, but npm install failed. Run it yourself: cd demo-app && npm install'
  );
});

it.each<GitResult>([
  { status: 'skipped', reason: 'git not found' },
  { status: 'initialized-without-commit', reason: 'git not found' },
])('git $status is a warning, not a failure', async (gitResult) => {
  const result = await createProject(opts, { ...deps, git: () => gitResult });
  expect(result.exitCode).toBe(0);
  expect(shown).toContainEqual(expect.stringMatching(/^warning: .*git not found$/));
});

it('honours install:false and git:false', async () => {
  await createProject({ ...opts, install: false, git: false }, deps);
  expect(calls).toEqual([]);
});

it('lists npm install in the next steps when it was skipped', async () => {
  await createProject({ ...opts, install: false }, deps);
  expect(shown.at(-1)).toBe('[Next steps] cd demo-app | npm install | npm run dev');
});

it('uses pnpm for the install and every message', async () => {
  const pnpmOpts = { ...opts, packageManager: 'pnpm' } as const;
  const install = vi.fn().mockResolvedValue(undefined);
  await createProject({ ...pnpmOpts, name: 'good' }, { ...deps, install });
  expect(install).toHaveBeenCalledWith(join(cwd, 'good'), 'pnpm');
  expect(shown.at(-1)).toBe('[Next steps] cd good | pnpm run dev');

  install.mockRejectedValue(new InstallError('x'));
  await createProject(pnpmOpts, { ...deps, install });
  expect(shown).toContain('error: pnpm install failed');
  expect(shown.at(-1)).toBe(
    'error: Project created, but pnpm install failed. Run it yourself: cd demo-app && pnpm install'
  );
});

it('reminds to start the database', async () => {
  await createProject({ ...opts, database: 'postgres' }, deps);
  expect(shown.at(-1)).toContain('Start PostgreSQL first: see README.md');
});

it('passes the generated secret to .env', async () => {
  await createProject(
    { ...opts, database: 'mongodb', auth: true },
    { ...deps, generateSecret: () => 'a'.repeat(64) }
  );
  expect(readFileSync(join(cwd, 'demo-app/.env'), 'utf8')).toContain('a'.repeat(64));
});
