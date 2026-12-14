import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { styleText } from 'node:util';
import { Command, CommanderError } from 'commander';
import { type CreateDeps, createProject } from './create-project.js';
import { initGitRepo } from './git.js';
import { installDependencies } from './install.js';
import { DATABASES, detectPackageManager } from './options.js';
import { type Asker, inquirerAsker } from './prompts.js';
import { type CliFlags, resolveOptions } from './resolve-options.js';
import { accent, createUi, muted } from './ui.js';

export type CliEnv = { asker: Asker; deps: CreateDeps; out: (text: string) => void };

const SUCCESS_CODES = ['commander.helpDisplayed', 'commander.help', 'commander.version'];

const readVersion = (): string =>
  JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;

const defaultDeps = (): CreateDeps => ({
  cwd: process.cwd(),
  generateSecret: () => randomBytes(32).toString('hex'),
  install: installDependencies,
  git: (dir) => initGitRepo(dir),
  ui: createUi(),
});

const writeToStdout = (text: string): void => {
  process.stdout.write(text);
};

export const run = async (argv: string[], env: Partial<CliEnv> = {}): Promise<number> => {
  const { asker = inquirerAsker, deps = defaultDeps(), out = writeToStdout } = env;
  const version = readVersion();
  let exitCode = 0;

  const program = new Command('express-beginner-starter')
    .description('Create an Express project that installs, starts, lints and tests cleanly.')
    .version(version)
    .exitOverride()
    .configureOutput({ writeOut: out, writeErr: out })
    .addHelpText('after', '\nRun "express-beginner-starter create --help" to see every flag.');

  program
    .command('create')
    .argument('[name]', 'project name, also used as the folder name')
    .description('Create a new Express project. Asks for anything not given as a flag.')
    .option('--db <database>', `database: ${DATABASES.join(', ')} (default: none)`)
    .option('--auth', 'add JWT auth, needs a database (default: on with a database)')
    .option('--no-auth', 'skip JWT auth')
    .option('--tests', 'add Vitest tests (default: on)')
    .option('--no-tests', 'skip tests')
    .option('--git', 'create a git repository (default: on)')
    .option('--no-git', 'skip git')
    .option('--install', 'install dependencies (default: on)')
    .option('--no-install', 'skip installing dependencies')
    .option('-y, --yes', 'use the defaults instead of asking, needs a name')
    .action(async (name: string | undefined, flags: CliFlags) => {
      deps.ui.box([
        `${accent('✻')} express-beginner-starter  ${muted(`v${version}`)}`,
        "  Let's create your Express project.",
      ]);
      const options = await resolveOptions(name, flags, asker);
      const packageManager = detectPackageManager(process.env.npm_config_user_agent);
      if (!flags.yes) out('\n');
      ({ exitCode } = await createProject({ ...options, packageManager }, deps));
    });

  try {
    await program.parseAsync(argv);
    return exitCode;
  } catch (error) {
    // Commander has already printed its own message.
    if (error instanceof CommanderError) return SUCCESS_CODES.includes(error.code) ? 0 : 1;
    if (error instanceof Error && error.name === 'ExitPromptError') {
      out('Cancelled.\n');
      return 130;
    }
    out(`${styleText('red', error instanceof Error ? error.message : String(error))}\n`);
    return 1;
  }
};
