import { expect, it } from 'vitest';
import { UserError } from '../src/options.js';
import { resolveOptions } from '../src/resolve-options.js';
import { askerReturning, never } from './helpers/asker.js';

const AUTH_NEEDS_DATABASE = 'JWT auth needs a database. Pick one with --db.';

it('uses flags without prompting', async () => {
  const flags = { db: 'mysql', auth: true, tests: false, git: false, install: false };
  expect(await resolveOptions('api', flags, never)).toEqual({
    name: 'api',
    database: 'mysql',
    auth: true,
    tests: false,
    git: false,
    install: false,
  });
});

it('--yes defaults', async () => {
  expect(await resolveOptions('api', { yes: true }, never)).toEqual({
    name: 'api',
    database: 'none',
    auth: false,
    tests: true,
    git: true,
    install: true,
  });
});

it('--yes turns auth on when a database is chosen', async () => {
  expect((await resolveOptions('api', { yes: true, db: 'mongodb' }, never)).auth).toBe(true);
  expect((await resolveOptions('api', { yes: true, db: 'mongodb', auth: false }, never)).auth).toBe(
    false
  );
});

it('--yes needs a name', async () => {
  await expect(resolveOptions(undefined, { yes: true }, never)).rejects.toThrow(
    'Project name is required with --yes'
  );
});

it('--auth without a database', async () => {
  for (const flags of [
    { db: 'none', auth: true },
    { yes: true, auth: true },
  ]) {
    await expect(resolveOptions('api', flags, never)).rejects.toThrow(AUTH_NEEDS_DATABASE);
  }
});

it('--auth still asks which database, and fails when the answer is none', async () => {
  const ask = askerReturning({ database: 'mysql' });
  expect(await resolveOptions('api', { auth: true }, ask)).toMatchObject({
    database: 'mysql',
    auth: true,
  });
  const none = askerReturning({ database: 'none' });
  await expect(resolveOptions('api', { auth: true }, none)).rejects.toThrow(AUTH_NEEDS_DATABASE);
  expect(none.tests).not.toHaveBeenCalled();
});

it('asks for everything that has no flag', async () => {
  const ask = askerReturning({ tests: false, git: false });
  expect(await resolveOptions(undefined, {}, ask)).toEqual({
    name: 'asked-name',
    database: 'postgres',
    auth: true,
    tests: false,
    git: false,
    install: true,
  });
});

it('does not ask about auth without a database', async () => {
  const ask = askerReturning({ database: 'none' });
  expect((await resolveOptions('api', {}, ask)).auth).toBe(false);
  expect(ask.auth).not.toHaveBeenCalled();
});

it('validates a flag-given name', async () => {
  await expect(resolveOptions('Bad Name', { yes: true }, never)).rejects.toThrow(UserError);
});

it('validates every given value before asking', async () => {
  await expect(resolveOptions(undefined, { db: 'oracle' }, never)).rejects.toThrow(UserError);
});
