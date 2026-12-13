import type { ProjectOptions } from '../options.js';
import type { GeneratedFile } from '../render.js';

/** Pads the cells the way Prettier does, so the generated README passes `prettier --check`. */
const table = (header: string[], rows: string[][]): string => {
  const widths = header.map((_, column) =>
    Math.max(...[header, ...rows].map((row) => (row[column] ?? '').length))
  );
  const line = (cells: string[]): string =>
    `| ${cells.map((cell, column) => cell.padEnd(widths[column] ?? 0)).join(' | ')} |`;
  const separator = widths.map((width) => '-'.repeat(width));
  return [header, separator, ...rows].map(line).join('\n');
};

const code = (...lines: string[]): string => ['```bash', ...lines, '```'].join('\n');

const routesTable = (): string =>
  table(
    ['Method', 'Route', 'What it does'],
    [['GET', '`/api/health`', 'Returns `{ "status": "ok" }`']]
  );

const scriptsTable = ({ tests }: ProjectOptions): string =>
  table(
    ['Command', 'What it does'],
    [
      ['`npm run dev`', 'Starts the server and restarts it when a file changes'],
      ['`npm start`', 'Starts the server'],
      ['`npm run lint`', 'Checks the code with ESLint'],
      ['`npm run format`', 'Formats the code with Prettier'],
      ...(tests
        ? [
            ['`npm test`', 'Runs the tests once'],
            ['`npm run test:watch`', 'Runs the tests again when a file changes'],
          ]
        : []),
    ]
  );

export const renderReadme = (options: ProjectOptions): GeneratedFile => {
  const features = ['An Express 5 API with helmet, cors and request logging'];
  if (options.tests) features.push('Tests with Vitest and Supertest, in `tests/`');

  const sections = [
    `# ${options.name}`,
    'Generated with [express-beginner-starter](https://www.npmjs.com/package/express-beginner-starter).',
    '## What you got',
    features.map((feature) => `- ${feature}`).join('\n'),
    '## Run it',
    code('npm install', 'npm run dev'),
    'Then open http://localhost:3000/api/health. Settings such as the port live in `.env`. Git ignores that file, so list new variables in `.env.example` too.',
    '## Routes',
    routesTable(),
    '## Scripts',
    scriptsTable(options),
  ];
  return { path: 'README.md', content: `${sections.join('\n\n')}\n` };
};
