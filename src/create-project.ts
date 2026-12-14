import { join } from 'node:path';
import type { GitResult } from './git.js';
import { InstallError } from './install.js';
import { DATABASE_NAMES, type PackageManager, type ProjectOptions } from './options.js';
import { renderProject } from './render.js';
import type { Ui } from './ui.js';
import { writeProject } from './write-project.js';

export type CreateDeps = {
  cwd: string;
  generateSecret: () => string;
  install: (dir: string, packageManager: PackageManager) => Promise<void>;
  git: (dir: string) => GitResult;
  ui: Ui;
};

export type CreateResult = { exitCode: 0 | 1; projectDir: string };

const runInstall = async (
  dir: string,
  packageManager: PackageManager,
  { install, ui }: Pick<CreateDeps, 'install' | 'ui'>
): Promise<boolean> => {
  const startedAt = Date.now();
  const stop = ui.start('Installing dependencies…');
  try {
    await install(dir, packageManager);
    stop();
    ui.report(
      'success',
      `Installed dependencies (${Math.round((Date.now() - startedAt) / 1000)}s)`
    );
    return true;
  } catch (error) {
    stop();
    if (!(error instanceof InstallError)) throw error;
    ui.report('error', `${packageManager} install failed`);
    ui.raw(error.output);
    return false;
  }
};

const runGit = (dir: string, { git, ui }: Pick<CreateDeps, 'git' | 'ui'>): void => {
  const stop = ui.start('Creating the first commit…');
  const result = git(dir);
  stop();
  if (result.status === 'committed') ui.report('success', 'Created the first commit');
  if (result.status === 'skipped') {
    ui.report('warning', `No git repository created: ${result.reason}`);
  }
  if (result.status === 'initialized-without-commit') {
    ui.report('warning', `Git repository created, but without a first commit: ${result.reason}`);
  }
};

export const createProject = async (
  options: ProjectOptions,
  { cwd, generateSecret, install, git, ui }: CreateDeps
): Promise<CreateResult> => {
  const projectDir = join(cwd, options.name);
  const installCommand = `${options.packageManager} install`;
  const files = renderProject(options, { jwtSecret: generateSecret() });
  writeProject(projectDir, files);
  ui.report('success', `Created ${files.length} files`);

  const installed =
    !options.install || (await runInstall(projectDir, options.packageManager, { install, ui }));
  if (options.git) runGit(projectDir, { git, ui });

  if (!installed) {
    ui.report(
      'error',
      `Project created, but ${installCommand} failed. Run it yourself: cd ${options.name} && ${installCommand}`
    );
    return { exitCode: 1, projectDir };
  }

  const steps = [
    `cd ${options.name}`,
    ...(options.install ? [] : [installCommand]),
    `${options.packageManager} run dev`,
  ];
  const reminder =
    options.database === 'none'
      ? []
      : ['', `Start ${DATABASE_NAMES[options.database]} first: see README.md`];
  ui.box([...steps, ...reminder], 'Next steps');
  return { exitCode: 0, projectDir };
};
