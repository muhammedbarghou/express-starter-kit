import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { installDependencies, InstallError } from '../src/install.js';

it('rejects when npm install fails', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'ebs-install-'));
  writeFileSync(join(dir, 'package.json'), '{bad');
  await expect(installDependencies(dir)).rejects.toThrow(InstallError);
  rmSync(dir, { recursive: true, force: true });
}, 30_000);
