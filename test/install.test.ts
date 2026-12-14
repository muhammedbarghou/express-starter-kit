import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { installDependencies, InstallError } from '../src/install.js';

it("rejects with npm's own output when npm install fails", async () => {
  const dir = mkdtempSync(join(tmpdir(), 'ebs-install-'));
  writeFileSync(join(dir, 'package.json'), '{bad');
  const error = await installDependencies(dir, 'npm').catch((reason: unknown) => reason);
  expect(error).toBeInstanceOf(InstallError);
  expect(error).toMatchObject({ output: expect.stringContaining('EJSONPARSE') });
  rmSync(dir, { recursive: true, force: true });
}, 30_000);
