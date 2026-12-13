import { spawnSync } from 'node:child_process';
import { dirname } from 'node:path';

export type CommandResult = { ok: boolean; notFound: boolean; stderr: string };

export type CommandRunner = (command: string, args: string[], cwd: string) => CommandResult;

export type GitResult =
  | { status: 'committed' }
  | { status: 'initialized-without-commit'; reason: string }
  | { status: 'skipped'; reason: string };

const runCommand: CommandRunner = (command, args, cwd) => {
  const { status, error, stderr } = spawnSync(command, args, { cwd, encoding: 'utf8' });
  return {
    ok: status === 0,
    notFound: error !== undefined && 'code' in error && error.code === 'ENOENT',
    stderr: stderr ?? '',
  };
};

export const initGitRepo = (dir: string, run: CommandRunner = runCommand): GitResult => {
  if (run('git', ['--version'], dir).notFound) {
    return { status: 'skipped', reason: 'git is not installed' };
  }
  if (run('git', ['rev-parse', '--is-inside-work-tree'], dirname(dir)).ok) {
    return { status: 'skipped', reason: 'this folder is already inside a git repository' };
  }

  const init = run('git', ['init'], dir);
  if (!init.ok) return { status: 'skipped', reason: `git init failed: ${init.stderr.trim()}` };

  const add = run('git', ['add', '-A'], dir);
  if (!add.ok) {
    return {
      status: 'initialized-without-commit',
      reason: `git add failed: ${add.stderr.trim()}`,
    };
  }

  const commit = run('git', ['commit', '-m', 'Initial commit from express-beginner-starter'], dir);
  if (!commit.ok) {
    return {
      status: 'initialized-without-commit',
      reason: `git commit failed. Check that git config user.name and user.email are set. git said: ${commit.stderr.trim()}`,
    };
  }
  return { status: 'committed' };
};
