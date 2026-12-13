import { confirm, input, select } from '@inquirer/prompts';
import { type Database, validateProjectName } from './options.js';

export type Asker = {
  name: () => Promise<string>;
  database: () => Promise<Database>;
  auth: () => Promise<boolean>;
  tests: () => Promise<boolean>;
  git: () => Promise<boolean>;
  install: () => Promise<boolean>;
};

export const inquirerAsker: Asker = {
  name: () =>
    input({ message: 'Project name:', validate: (value) => validateProjectName(value) ?? true }),
  database: () =>
    select<Database>({
      message: 'Database:',
      choices: [
        { name: 'None', value: 'none' },
        { name: 'MongoDB', value: 'mongodb' },
        { name: 'PostgreSQL', value: 'postgres' },
        { name: 'MySQL', value: 'mysql' },
      ],
    }),
  auth: () => confirm({ message: 'Add JWT register and login routes?' }),
  tests: () => confirm({ message: 'Add tests with Vitest?' }),
  git: () => confirm({ message: 'Create a git repository?' }),
  install: () => confirm({ message: 'Install dependencies now?' }),
};
