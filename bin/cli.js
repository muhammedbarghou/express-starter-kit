#!/usr/bin/env node

import inquirer from 'inquirer';

async function main() {
  const answers = await inquirer.prompt([
    {
      type: 'list',
      name: 'language',
      message: 'Choose a language:',
      choices: ['JavaScript', 'TypeScript'],
    },
    {
      type: 'list',
      name: 'database',
      message: 'Choose a database:',
      choices: ['MongoDB', 'PostgreSQL', 'MySQL'],
    }
  ]);

  console.log('Creating project with:', answers);
}

main();


