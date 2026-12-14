import type { ProjectOptions } from './options.js';
import { renderAuth } from './templates/auth.js';
import { renderBase } from './templates/base.js';
import { renderDatabase } from './templates/database.js';
import { renderEnv } from './templates/env.js';
import { renderPackageJson } from './templates/package-json.js';
import { renderReadme } from './templates/readme.js';
import { renderTests } from './templates/tests.js';
import { renderTooling } from './templates/tooling.js';

/** `path` is POSIX-style and relative to the project root. */
export type GeneratedFile = { path: string; content: string };

export type RenderSecrets = { jwtSecret: string };

export const renderProject = (options: ProjectOptions, secrets: RenderSecrets): GeneratedFile[] => [
  ...renderBase(options),
  ...renderDatabase(options),
  ...renderAuth(options),
  ...renderTooling(options),
  ...renderEnv(options, secrets),
  ...renderTests(options),
  renderPackageJson(options),
  renderReadme(options),
];
