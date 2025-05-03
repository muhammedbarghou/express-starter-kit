import fs from 'fs';
import path from 'path';
import chalk from 'chalk';
import { fileURLToPath } from 'url';
import { generateProjectStructure } from './generators/structure.js';
import { generatePackageJson } from './generators/package.js';
import { generateMainFiles } from './generators/main-files.js';
import { execSync } from 'child_process';
// import { generateDatabaseConfig } from './generators/database.js';
// import { generateAuthFiles } from './generators/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


export const createProject = async (answers) => {
    const projectDir = path.join(__dirname, '..', answers.projectName);
    if (fs.existsSync(projectDir)) {
        throw new Error(`Directory ${answers.projectName} already exists. Please choose a different name.`);
    }
    console.log(chalk.blue('Creating project structure...'));

    try {
        fs.mkdirSync(projectDir, { recursive: true });
        await generateProjectStructure(projectDir);
        await generatePackageJson(projectDir, answers);
        await generateMainFiles(projectDir, answers);

        if (answers.gitInit) {
            try {
                execSync('git init', { cwd: projectDir, stdio: 'ignore' });
                execSync('git add .', { cwd: projectDir, stdio: 'ignore' });
                execSync('git commit -m "Initial commit"', { cwd: projectDir, stdio: 'ignore' });
                console.log(chalk.green('Initialized a new git repository!'));
            } catch  {
                console.log(chalk.yellow('Warning: Git repository could not be initialized.'));
            }
        }

        console.log(chalk.green('Project structure created successfully!'));
    } catch (error) {
        console.error(chalk.red('Error creating project:'), error);
    }

}
