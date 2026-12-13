import { styleText } from 'node:util';
import { confirm, input, select } from '@inquirer/prompts';
import { DATABASE_NAMES, DATABASES, type Database, validateProjectName } from './options.js';
import { accent, muted } from './ui.js';

export type Asker = {
  name: () => Promise<string>;
  database: () => Promise<Database>;
  auth: () => Promise<boolean>;
  tests: () => Promise<boolean>;
  git: () => Promise<boolean>;
  install: () => Promise<boolean>;
};

const LABEL_WIDTH = 13;

/** Shows the full question while asking, then only a short label next to the answer. */
export const questionTheme = (label: string) => ({
  prefix: { idle: accent('❯'), done: muted('❯') },
  icon: { cursor: '●' },
  style: {
    message: (question: string, status: string): string =>
      status === 'done' ? muted(label.padEnd(LABEL_WIDTH)) : styleText('bold', question),
    answer: accent,
    highlight: accent,
  },
});

export const inquirerAsker: Asker = {
  name: () =>
    input({
      message: 'What is your project called?',
      validate: (value) => validateProjectName(value) ?? true,
      theme: questionTheme('Project name'),
    }),
  database: () =>
    select<Database>({
      message: 'Which database do you want?',
      choices: DATABASES.map((value) => ({ name: DATABASE_NAMES[value], value })),
      theme: questionTheme('Database'),
    }),
  auth: () =>
    confirm({ message: 'Add JWT register and login routes?', theme: questionTheme('JWT auth') }),
  tests: () => confirm({ message: 'Add tests with Vitest?', theme: questionTheme('Tests') }),
  git: () => confirm({ message: 'Create a git repository?', theme: questionTheme('Git') }),
  install: () => confirm({ message: 'Install dependencies now?', theme: questionTheme('Install') }),
};
