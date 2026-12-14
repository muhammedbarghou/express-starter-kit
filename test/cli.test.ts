import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { run } from '../src/cli.js';
import type { CreateDeps } from '../src/create-project.js';
import { never } from './helpers/asker.js';

const collect = () => {
  let text = '';
  return Object.assign((chunk: string) => void (text += chunk), { text: () => text });
};

const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
const ignore = (): void => {};
const depsIn = (cwd: string, box: CreateDeps['ui']['box'] = ignore): CreateDeps => ({
  cwd,
  generateSecret: () => '0'.repeat(64),
  install: async () => {},
  git: () => ({ status: 'committed' }),
  ui: { box, start: () => ignore, report: ignore, raw: ignore },
});

let cwd: string;
beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), 'ebs-cli-'));
});
afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(cwd, { recursive: true, force: true });
});

it('prints help with no args', async () => {
  const out = collect();
  expect(await run(['node', 'bin'], { out })).toBe(0);
  expect(out.text()).toContain('create --help');
});

it('lists every flag in the create help', async () => {
  const out = collect();
  expect(await run(['node', 'bin', 'create', '--help'], { out })).toBe(0);
  for (const flag of ['--db', '--no-auth', '--no-tests', '--no-git', '--no-install', '--yes']) {
    expect(out.text()).toContain(flag);
  }
});

it('prints the version', async () => {
  const out = collect();
  expect(await run(['node', 'bin', '--version'], { out })).toBe(0);
  expect(out.text()).toContain(version);
});

it('creates a project and exits 0', async () => {
  const out = collect();
  const argv = ['node', 'bin', 'create', 'api', '--yes', '--no-tests'];
  expect(await run(argv, { out, asker: never, deps: depsIn(cwd) })).toBe(0);
  expect(readdirSync(join(cwd, 'api'))).not.toContain('tests');
});

it('creates a pnpm project when started with pnpm', async () => {
  vi.stubEnv('npm_config_user_agent', 'pnpm/12.29.0 npm/? node/v24.16.0 linux x64');
  const argv = ['node', 'bin', 'create', 'api', '--yes'];
  expect(await run(argv, { out: collect(), asker: never, deps: depsIn(cwd) })).toBe(0);
  expect(readFileSync(join(cwd, 'api/README.md'), 'utf8')).toContain('pnpm install');
});

it('Ctrl+C exits 130 and writes nothing', async () => {
  const cancel = Object.assign(new Error('x'), { name: 'ExitPromptError' });
  const out = collect();
  const asker = { ...never, name: () => Promise.reject(cancel) };
  expect(await run(['node', 'bin', 'create'], { out, asker, deps: depsIn(cwd) })).toBe(130);
  expect(out.text()).toContain('Cancelled.');
  expect(readdirSync(cwd)).toEqual([]);
});

it('welcomes with the version before the first question', async () => {
  const events: string[] = [];
  const asker = {
    ...never,
    name: async () => {
      events.push('name prompt');
      return 'api';
    },
  };
  const deps = depsIn(cwd, (lines) => events.push(lines.join(' ')));
  const argv = ['node', 'bin', 'create', '--db', 'none', '--no-tests', '--no-git', '--no-install'];
  const out = collect();
  expect(await run(argv, { out, asker, deps })).toBe(0);
  expect(events[0]).toContain(`v${version}`);
  expect(events[1]).toBe('name prompt');
  // A blank line separates the answers from the progress steps.
  expect(out.text()).toBe('\n');
});

it('UserError exits 1 with its message', async () => {
  const out = collect();
  expect(await run(['node', 'bin', 'create', 'api', '--db', 'oracle'], { out })).toBe(1);
  expect(out.text()).toContain('none, mongodb, postgres, mysql');
});

it('exits 1 when a file already has the project name', async () => {
  writeFileSync(join(cwd, 'api'), 'mine');
  const out = collect();
  const argv = ['node', 'bin', 'create', 'api', '--yes'];
  expect(await run(argv, { out, asker: never, deps: depsIn(cwd) })).toBe(1);
  expect(out.text()).toContain('"api" already exists');
});

it('exits 1 for an unknown flag', async () => {
  const out = collect();
  expect(await run(['node', 'bin', 'create', 'api', '--nope'], { out })).toBe(1);
  expect(out.text()).toContain('--nope');
});
