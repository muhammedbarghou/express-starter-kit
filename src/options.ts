export const DATABASES = ['none', 'mongodb', 'postgres', 'mysql'] as const;

export type Database = (typeof DATABASES)[number];

export const DATABASE_NAMES: Record<Database, string> = {
  none: 'None',
  mongodb: 'MongoDB',
  postgres: 'PostgreSQL',
  mysql: 'MySQL',
};

export type PackageManager = 'npm' | 'pnpm';

export type ProjectOptions = {
  name: string;
  database: Database;
  auth: boolean;
  tests: boolean;
  git: boolean;
  install: boolean;
  packageManager: PackageManager;
};

/** The message is shown to the user as-is and the run exits with 1. */
export class UserError extends Error {}

export const validateProjectName = (name: string): string | undefined => {
  if (name.length < 1 || name.length > 214) {
    return 'Project name must be between 1 and 214 characters.';
  }
  if (!/^[a-z0-9][a-z0-9._-]*$/.test(name)) {
    return 'Project name can only use lowercase letters, digits, "-", "_" and ".", and must start with a letter or digit.';
  }
  return undefined;
};

export const parseDatabase = (value: string): Database => {
  const database = DATABASES.find((candidate) => candidate === value);
  if (!database) {
    throw new UserError(`Unknown database "${value}". Use one of: ${DATABASES.join(', ')}.`);
  }
  return database;
};

export const toDatabaseName = (projectName: string): string =>
  projectName.replace(/[^a-z0-9_]/g, '_');

/** npx and pnpm dlx both describe themselves in the npm_config_user_agent variable. */
export const detectPackageManager = (userAgent: string | undefined): PackageManager =>
  userAgent?.startsWith('pnpm/') ? 'pnpm' : 'npm';
