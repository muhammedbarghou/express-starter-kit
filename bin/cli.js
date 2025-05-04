#!/usr/bin/env node

import process from 'process';
import inquirer from 'inquirer';
import fs from 'fs';
import path from 'path';
import { Command } from 'commander';
import chalk from 'chalk';
import { fileURLToPath } from 'url';
import { createProject } from '../src/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const program = new Command();

let packageJson;
try {
  const packageJsonPath = path.join(__dirname, '../package.json');
  if (!fs.existsSync(packageJsonPath)) {
    console.error(chalk.red('❌ package.json not found.'));
    process.exit(1);
  }
  packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
} catch (error) {
  console.error(chalk.red('❌ Failed to read package.json:'), error);
  process.exit(1);
}

program
  .name('express-beginner-kit')
  .description('CLI to bootstrap your Express.js projects')
  .version(packageJson.version);

program
  .command('create')
  .description('Create a new Express.js project')
  .action(async () => {
    console.log(chalk.blue('🚀 Welcome to Express Starter Kit!'));
    console.log(chalk.yellow('Let\'s set up your new Express.js project.\n'));

    let answers;
    try {
      answers = await inquirer.prompt([
        {
          type: 'input',
          name: 'projectName',
          message: 'What is your project name?',
          validate: (input) => {
            if (!input || typeof input !== 'string' || !input.trim()) return 'Project name cannot be empty.';
            if (/[/\\?%*:|"<>]/g.test(input)) {
              return 'Project name contains invalid characters (e.g. / \\ ? % * : | " < >)';
            }
            if (fs.existsSync(path.resolve(process.cwd(), input))) {
              return 'A folder with this project name already exists.';
            }
            return true;
          },
          filter: (input) => input.trim(),
        },
        {
          type: 'list',
          name: 'database',
          message: 'Which database do you want to use?',
          choices: ['None', 'MongoDB', 'PostgreSQL', 'MySQL'],
          default: 'None',
        },
        {
          type: 'confirm',
          name: 'includeTesting',
          message: 'Include testing setup?',
          default: true,
        },
        {
          type: 'list',
          name: 'testingFramework',
          message: 'Which testing framework do you want to use?',
          choices: ['Jest', 'Mocha'],
          default: 'Jest',
          when: (answers) => answers.includeTesting,
        },
        {
          type: 'confirm',
          name: 'includeAuth',
          message: 'Include authentication setup?',
          default: true,
        },
        {
          type: 'list',
          name: 'authType',
          message: 'Which authentication method do you want to use?',
          choices: ['JWT', 'Passport', 'None'],
          default: 'JWT',
          when: (answers) => answers.includeAuth,
        },
        {
          type: 'confirm',
          name: 'gitInit',
          message: 'Initialize a git repository?',
          default: true,
        },
      ]);
    } catch (promptError) {
      console.error(chalk.red('❌ Prompt failed:'), promptError);
      process.exit(1);
    }

    try {
      await createProject(answers);
      console.log(chalk.green('\n✅ Project created successfully!'));
      console.log(chalk.blue(`\nNext steps:`));
      console.log(chalk.white(`  1. cd ${answers.projectName}`));
      console.log(chalk.white('  2. npm install'));
      console.log(chalk.white('  3. npm run dev'));
      console.log(chalk.blue('\nHappy coding! 🎉'));
      process.exit(0);
    } catch (error) {
      console.error(chalk.red('❌ Error creating project:'), error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

program.parse(process.argv);

if (!process.argv.slice(2).length) {
  program.outputHelp();
  process.exit(0);
}


