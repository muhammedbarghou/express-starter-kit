import { join } from 'node:path';
import type { GitResult } from './git.js';
import { InstallError } from './install.js';
import type { Logger } from './logger.js';
import type { ProjectOptions } from './options.js';
import { renderProject } from './render.js';
import { writeProject } from './write-project.js';

export type CreateDeps = {
  cwd: string;
  generateSecret: () => string;
  install: (dir: string) => Promise<void>;
  git: (dir: string) => GitResult;
  log: Logger;
};

export type CreateResult = { exitCode: 0 | 1; projectDir: string };

const tryInstall = async (dir: string, install: CreateDeps['install']): Promise<boolean> => {
  try {
    await install(dir);
    return true;
  } catch (error) {
    if (error instanceof InstallError) return false;
    throw error;
  }
};

const warnAboutGit = (result: GitResult, log: Logger): void => {
  if (result.status === 'skipped') log.warn(`No git repository created: ${result.reason}`);
  if (result.status === 'initialized-without-commit') {
    log.warn(`Git repository created, but without a first commit: ${result.reason}`);
  }
};

export const createProject = async (
  options: ProjectOptions,
  { cwd, generateSecret, install, git, log }: CreateDeps
): Promise<CreateResult> => {
  const projectDir = join(cwd, options.name);
  writeProject(projectDir, renderProject(options, { jwtSecret: generateSecret() }));

  if (options.install) log.info('Installing dependencies...');
  const installed = !options.install || (await tryInstall(projectDir, install));
  if (options.git) warnAboutGit(git(projectDir), log);

  if (!installed) {
    log.error(
      `Project created, but npm install failed. Run it yourself: cd ${options.name} && npm install`
    );
    return { exitCode: 1, projectDir };
  }

  const steps = [`cd ${options.name}`, ...(options.install ? [] : ['npm install']), 'npm run dev'];
  log.success(`Created ${options.name}.`);
  log.info(`Next steps:\n${steps.map((step) => `  ${step}`).join('\n')}`);
  if (options.database !== 'none') {
    log.info('The server needs a running database. README.md shows how to start one.');
  }
  return { exitCode: 0, projectDir };
};
