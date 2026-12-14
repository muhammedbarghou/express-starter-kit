import type { ProjectOptions } from '../options.js';
import type { GeneratedFile } from '../render.js';
import { SEQUELIZE_OVERRIDES } from './versions.js';

const gitignore = `node_modules/
.env
*.log
.DS_Store
`;

const prettierrc = `{
  "singleQuote": true,
  "printWidth": 100
}
`;

const eslintConfig = `import js from '@eslint/js';
import globals from 'globals';

export default [
  js.configs.recommended,
  {
    languageOptions: { globals: globals.node },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
];
`;

const LOCKFILES = { npm: 'package-lock.json', pnpm: 'pnpm-lock.yaml' } as const;

// pnpm ignores "overrides" in package.json and reads them from this file.
const pnpmWorkspace = `# Replaces a uuid version with a known vulnerability that sequelize asks for.
overrides:
  uuid: ${SEQUELIZE_OVERRIDES.uuid}
`;

export const renderTooling = ({ database, packageManager }: ProjectOptions): GeneratedFile[] => [
  { path: '.gitignore', content: gitignore },
  { path: '.prettierrc', content: prettierrc },
  { path: '.prettierignore', content: `${LOCKFILES[packageManager]}\n` },
  { path: 'eslint.config.js', content: eslintConfig },
  ...(packageManager === 'pnpm' && (database === 'postgres' || database === 'mysql')
    ? [{ path: 'pnpm-workspace.yaml', content: pnpmWorkspace }]
    : []),
];
