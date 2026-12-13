import { lstatSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { UserError } from './options.js';
import type { GeneratedFile } from './render.js';

export const writeProject = (targetDir: string, files: GeneratedFile[]): void => {
  if (lstatSync(targetDir, { throwIfNoEntry: false })) {
    throw new UserError(`"${basename(targetDir)}" already exists here. Pick another project name.`);
  }
  mkdirSync(targetDir);
  try {
    for (const { path, content } of files) {
      const filePath = join(targetDir, path);
      mkdirSync(dirname(filePath), { recursive: true });
      writeFileSync(filePath, content);
    }
  } catch (error) {
    rmSync(targetDir, { recursive: true, force: true });
    throw error;
  }
};
