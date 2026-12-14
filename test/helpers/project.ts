import { posix } from 'node:path';
import { DATABASES, type ProjectOptions } from '../../src/options.js';
import { type GeneratedFile, renderProject, type RenderSecrets } from '../../src/render.js';

type GeneratedPackage = {
  private: boolean;
  license?: string;
  engines: { node: string };
  scripts: Record<string, string>;
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
};

export const minimal: ProjectOptions = {
  name: 'demo-app',
  database: 'none',
  auth: false,
  tests: false,
  git: false,
  install: false,
  packageManager: 'npm',
};

export const S: RenderSecrets = { jwtSecret: '0'.repeat(64) };

export const fileContent = (files: GeneratedFile[], path: string): string => {
  const file = files.find((candidate) => candidate.path === path);
  if (!file) throw new Error(`${path} was not generated`);
  return file.content;
};

const parsePackage = (files: GeneratedFile[]): GeneratedPackage =>
  JSON.parse(fileContent(files, 'package.json'));

export const pkg = (options: ProjectOptions): GeneratedPackage =>
  parsePackage(renderProject(options, S));

export const paths = (options: ProjectOptions): string[] =>
  renderProject(options, S)
    .map((file) => file.path)
    .sort();

export const deps = (options: ProjectOptions): string[] => Object.keys(pkg(options).dependencies);

export const allCombos = (): ProjectOptions[] =>
  DATABASES.flatMap((database) =>
    (database === 'none' ? [false] : [false, true]).flatMap((auth) =>
      [false, true].map((tests) => ({ ...minimal, database, auth, tests }))
    )
  );

const importsOf = (file: GeneratedFile): string[] =>
  file.path.endsWith('.js')
    ? [...file.content.matchAll(/(?:from|import)\s+'([^']+)'/g)].map((match) => match[1] ?? '')
    : [];

export const unresolvedImports = (files: GeneratedFile[]): string[] => {
  const generated = new Set(files.map((file) => file.path));
  return files.flatMap((file) =>
    importsOf(file)
      .filter((specifier) => specifier.startsWith('.'))
      .map((specifier) => posix.join(posix.dirname(file.path), specifier))
      .filter((target) => !generated.has(target))
      .map((target) => `${file.path} -> ${target}`)
  );
};

const LOADED_BY_SEQUELIZE = ['pg', 'pg-hstore', 'mysql2'];

export const unusedDependencies = (files: GeneratedFile[]): string[] => {
  const { dependencies, devDependencies, scripts } = parsePackage(files);
  const imported = files.flatMap(importsOf);
  const commands = Object.values(scripts).map((script) => script.split(' ')[0]);
  const isUsed = (name: string): boolean =>
    commands.includes(name) ||
    imported.some((specifier) => specifier === name || specifier.startsWith(`${name}/`)) ||
    (LOADED_BY_SEQUELIZE.includes(name) && imported.includes('sequelize'));
  return Object.keys({ ...dependencies, ...devDependencies }).filter((name) => !isUsed(name));
};
