import type { ProjectOptions } from './options.js';
import { renderBase } from './templates/base.js';
import { renderEnv } from './templates/env.js';
import { renderPackageJson } from './templates/package-json.js';
import { renderReadme } from './templates/readme.js';
import { renderTests } from './templates/tests.js';
import { renderTooling } from './templates/tooling.js';

/** `path` is POSIX-style and relative to the project root. */
export type GeneratedFile = { path: string; content: string };

export type RenderSecrets = { jwtSecret: string };

export const renderProject = (options: ProjectOptions, secrets: RenderSecrets): GeneratedFile[] => [
  ...renderBase(),
  ...renderTooling(),
  ...renderEnv(),
  ...renderTests(options),
  renderPackageJson(options),
  renderReadme(options),
];
