import {
  type Database,
  parseDatabase,
  type ProjectOptions,
  UserError,
  validateProjectName,
} from './options.js';
import type { Asker } from './prompts.js';

export type CliFlags = {
  db?: string;
  auth?: boolean;
  tests?: boolean;
  git?: boolean;
  install?: boolean;
  yes?: boolean;
};

/** The --yes answers. `auth` is only used when a database is chosen. */
const DEFAULTS: Omit<Asker, 'name'> = {
  database: async () => 'none',
  auth: async () => true,
  tests: async () => true,
  git: async () => true,
  install: async () => true,
};

const checkAuth = (auth: boolean | undefined, database: Database | undefined): void => {
  if (auth && database === 'none') {
    throw new UserError('JWT auth needs a database. Pick one with --db.');
  }
};

export const resolveOptions = async (
  givenName: string | undefined,
  flags: CliFlags,
  ask: Asker
): Promise<Omit<ProjectOptions, 'packageManager'>> => {
  if (givenName === undefined && flags.yes) {
    throw new UserError('Project name is required with --yes');
  }
  const nameError = givenName === undefined ? undefined : validateProjectName(givenName);
  if (nameError) throw new UserError(nameError);
  const givenDatabase = flags.db === undefined ? undefined : parseDatabase(flags.db);
  checkAuth(flags.auth, givenDatabase);

  const name = givenName ?? (await ask.name());
  const answers = flags.yes ? DEFAULTS : ask;
  const database = givenDatabase ?? (await answers.database());
  checkAuth(flags.auth, database);

  return {
    name,
    database,
    auth: database !== 'none' && (flags.auth ?? (await answers.auth())),
    tests: flags.tests ?? (await answers.tests()),
    git: flags.git ?? (await answers.git()),
    install: flags.install ?? (await answers.install()),
  };
};
