import fs from 'fs';
import path from 'path';
import chalk from 'chalk';

/**
 * Creates the basic folder structure for the Express.js project
 */


function getGitignoreContent() {
  return `# Logs
logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Runtime data
pids
*.pid
*.seed
*.pid.lock

# Dependency directories
node_modules/

# TypeScript cache
*.tsbuildinfo

# Output of 'npm pack'
*.tgz

# dotenv environment variable files
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# Build directory
dist/

# Coverage directory used by tools like istanbul
coverage/

# IDE files
.idea/
.vscode/
*.swp
*.swo

# OS specific
.DS_Store
Thumbs.db
`;
}

function getReadmeContent(projectName) {
  return `# ${projectName}

A modern Express.js application.

## Features

- MVC architecture
- Environment configuration
- API routing
- Error handling middleware
- Logger integration

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

\`\`\`bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Build for production
npm run build

# Run in production mode
npm start
\`\`\`

## Project Structure

\`\`\`
├── src/
│   ├── config/       # Configuration files
│   ├── controllers/  # Route controllers
│   ├── middleware/   # Custom middleware
│   ├── models/       # Data models
│   ├── routes/       # API routes
│   ├── services/     # Business logic
│   ├── utils/        # Utility functions
│   ├── app.js        # Express application setup
│   └── server.js     # Server entry point
├── public/           # Static files
├── tests/            # Test files
├── docs/             # Documentation
├── .env.example      # Example environment variables
├── .gitignore        # Git ignore file
├── package.json      # Project dependencies
└── README.md         # Project documentation
\`\`\`

## License

This project is licensed under the MPL-2.0 License - see the LICENSE file for details.
`;
}

function getEnvExampleContent() {
  return `# Application
NODE_ENV=development
PORT=3000
API_PREFIX=/api/

# Security
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=1d

# Database Configuration
# Uncomment the appropriate section based on your database choice

# MongoDB
# MONGODB_URI=mongodb://localhost:27017/mydatabase

# PostgreSQL
# POSTGRES_USER=postgres
# POSTGRES_PASSWORD=postgres
# POSTGRES_DB=mydatabase
# POSTGRES_HOST=localhost
# POSTGRES_PORT=5432

# MySQL
# MYSQL_USER=root
# MYSQL_PASSWORD=root
# MYSQL_DB=mydatabase
# MYSQL_HOST=localhost
# MYSQL_PORT=3306
`;
}

function getPrettierContent() {
  return `{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100,
  "bracketSpacing": true,
  "arrowParens": "avoid"
}`;
}

function getEslintContent() {
  return `
import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import { defineConfig } from "eslint/config";

export default defineConfig([
  { files: ["**/*.{js,mjs,cjs,ts}"], plugins: { js }, extends: ["js/recommended"] },
`;
}

export async function generateProjectStructure(projectDir) {
  console.log(chalk.blue('Setting up folder structure...'));
  
  const directories = [
    'src',
    'src/controllers',
    'src/routes',
    'src/models',
    'src/middleware',
    'src/utils',
    'src/config',
    'src/services',
    'public',
    'tests',
    'docs'
  ];
  
  for (const dir of directories) {
    const dirPath = path.join(projectDir, dir);
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(chalk.green(`✓ Created ${dir}/`));
  }
  
  // Create standard files
  const filesToCreate = [
    { path: '.gitignore', content: getGitignoreContent() },
    { path: 'README.md', content: getReadmeContent(path.basename(projectDir)) },
    { path: '.env.example', content: getEnvExampleContent() },
    { path: '.prettierrc', content: getPrettierContent() },
    { path: '.eslintrc.json', content: getEslintContent() }
  ];
  
  for (const file of filesToCreate) {
    fs.writeFileSync(path.join(projectDir, file.path), file.content);
    console.log(chalk.green(`✓ Created ${file.path}`));
  }
}