import type { GeneratedFile } from '../render.js';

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

export const renderTooling = (): GeneratedFile[] => [
  { path: '.gitignore', content: gitignore },
  { path: '.prettierrc', content: prettierrc },
  { path: '.prettierignore', content: 'package-lock.json\n' },
  { path: 'eslint.config.js', content: eslintConfig },
];
