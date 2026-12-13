import { spawnSync } from 'node:child_process';
import { mkdtempSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { runCli, runNpm, runServer, startServer } from './helpers.js';

const combos: [name: string, ...flags: string[]][] = [
  ['none-tests', '--db', 'none', '--tests'],
  ['none-bare', '--db', 'none', '--no-tests'],
  ['mongo-auth', '--db', 'mongodb', '--auth', '--tests'],
  ['pg-auth', '--db', 'postgres', '--auth', '--tests'],
  ['mysql-auth', '--db', 'mysql', '--auth', '--tests'],
  ['mongo-plain', '--db', 'mongodb', '--no-auth', '--no-tests'],
];

const DATABASE_ENV = {
  'mongo-auth': { MONGODB_URI: 'mongodb://127.0.0.1:27017/e2e' },
  'pg-auth': { DB_NAME: 'e2e', DB_USER: 'postgres', DB_PASSWORD: 'postgres' },
  'mysql-auth': { DB_NAME: 'e2e', DB_USER: 'root', DB_PASSWORD: 'root' },
};

// The later tests run the projects the first test generates, so run the whole file.
let tmp: string;
beforeAll(() => {
  tmp = mkdtempSync(join(realpathSync(tmpdir()), 'ebs-e2e-'));
});
afterAll(() => rmSync(tmp, { recursive: true, force: true, maxRetries: 5 }));

type Reply = { status: number; contentType: string | null; body: unknown };

const call = async (
  url: string,
  { method = 'GET', body, token }: { method?: string; body?: unknown; token?: string } = {}
): Promise<Reply> => {
  const headers = new Headers();
  if (body !== undefined) headers.set('Content-Type', 'application/json');
  if (token !== undefined) headers.set('Authorization', `Bearer ${token}`);
  const response = await fetch(url, {
    method,
    headers,
    // A string is sent as it is, to test malformed JSON.
    body: body === undefined || typeof body === 'string' ? body : JSON.stringify(body),
  });
  const text = await response.text();
  return {
    status: response.status,
    contentType: response.headers.get('content-type'),
    body: text === '' ? undefined : JSON.parse(text),
  };
};

const ok = { code: 0, output: expect.any(String) };

it.each(combos)('%s installs, lints, formats and tests', async (name, ...flags) => {
  const dir = join(tmp, name);
  expect(await runCli(['create', name, '--yes', '--no-git', ...flags], tmp)).toEqual(ok);
  expect(await runNpm(['run', 'lint'], dir)).toEqual(ok);
  expect(await runNpm(['exec', '--', 'prettier', '--check', '.'], dir)).toEqual(ok);
  if (flags.includes('--tests')) expect(await runNpm(['test'], dir)).toEqual(ok);
});

it('no-db server answers every error as JSON', async () => {
  const { baseUrl, stop } = await startServer(join(tmp, 'none-bare'));
  try {
    const health = await call(`${baseUrl}/api/health`);
    const unknown = await call(`${baseUrl}/nope`);
    const malformed = await call(`${baseUrl}/api/health`, { method: 'POST', body: '{bad' });
    expect(health).toMatchObject({ status: 200, body: { status: 'ok' } });
    expect(unknown).toMatchObject({ status: 404, body: { error: 'Not found' } });
    expect(malformed).toMatchObject({ status: 400, body: { error: expect.any(String) } });
    for (const { contentType } of [health, unknown, malformed]) {
      expect(contentType).toContain('application/json');
    }
  } finally {
    await stop();
  }
});

it('taken port prints the fixed message and exits 1', async () => {
  const dir = join(tmp, 'none-bare');
  const { baseUrl, stop } = await startServer(dir);
  try {
    const { port } = new URL(baseUrl);
    const { code, output } = await runServer(dir, { PORT: port });
    expect(code).toBe(1);
    expect(output).toContain(`Port ${port} is already in use. Set a different PORT in .env.`);
    expect(output).not.toContain('at Server');
  } finally {
    await stop();
  }
});

it('unreachable database exits 1 with the error', async () => {
  const { code, output } = await runServer(join(tmp, 'mongo-plain'), {
    MONGODB_URI: 'mongodb://127.0.0.1:1/e2e',
  });
  expect(code).toBe(1);
  expect(output).toContain('Could not connect to the database');
});

it('git run commits the lockfile', async () => {
  const identity = { NAME: 'Test', EMAIL: 'test@example.com' };
  const env = Object.fromEntries(
    Object.entries(identity).flatMap(([key, value]) => [
      [`GIT_AUTHOR_${key}`, value],
      [`GIT_COMMITTER_${key}`, value],
    ])
  );
  const args = ['create', 'with-git', '--yes', '--git', '--no-tests'];
  expect(await runCli(args, tmp, env)).toEqual(ok);

  const git = (...gitArgs: string[]): string =>
    spawnSync('git', gitArgs, { cwd: join(tmp, 'with-git'), encoding: 'utf8' }).stdout;
  const tracked = git('ls-files').split('\n');
  expect(tracked).toContain('package-lock.json');
  expect(tracked).not.toContain('.env');
  expect(git('log', '--format=%s')).toContain('Initial commit from express-beginner-starter');
});

describe.runIf(process.env.E2E_DB === '1').each(['mongo-auth', 'pg-auth', 'mysql-auth'] as const)(
  '%s against a real database',
  (name) => {
    let baseUrl: string;
    let stop: (() => Promise<void>) | undefined;
    beforeAll(async () => {
      ({ baseUrl, stop } = await startServer(join(tmp, name), DATABASE_ENV[name]));
    }, 30_000);
    afterAll(() => stop?.());

    it('auth follows the HTTP contract', async () => {
      const auth = (path: string): string => `${baseUrl}/api/auth/${path}`;
      const email = `user-${Date.now()}@example.com`;
      const user = { email, password: 'correct-horse' };
      const post = (path: string, body: unknown): Promise<Reply> =>
        call(auth(path), { method: 'POST', body });

      expect(await post('register', user)).toMatchObject({
        status: 201,
        body: { id: expect.anything(), email },
      });
      expect(await post('register', { ...user, email: email.toUpperCase() })).toMatchObject({
        status: 409,
        body: { error: 'Email already registered' },
      });
      expect((await post('register', { email, password: 'short' })).status).toBe(400);
      expect((await post('register', { password: user.password })).status).toBe(400);
      expect((await call(auth('register'), { method: 'POST' })).status).toBe(400);

      const login = await post('login', user);
      expect(login).toMatchObject({ status: 200, body: { token: expect.any(String) } });
      const wrong = { status: 401, body: { error: 'Invalid email or password' } };
      expect(await post('login', { ...user, password: 'wrong-horse' })).toMatchObject(wrong);
      expect(await post('login', { ...user, email: { $gt: '' } })).toMatchObject(wrong);

      const { token } = Object(login.body);
      const me = await call(auth('me'), { token });
      expect(me).toMatchObject({ status: 200, body: { email } });
      expect(Object.keys(Object(me.body)).sort()).toEqual(['email', 'id']);
      const unauthorized = { status: 401, body: { error: 'Unauthorized' } };
      expect(await call(auth('me'))).toMatchObject(unauthorized);
      expect(await call(auth('me'), { token: `${token}x` })).toMatchObject(unauthorized);
    });

    it('samples follow the HTTP contract', async () => {
      const samples = `${baseUrl}/api/samples`;
      const notFound = { status: 404, body: { error: 'Not found' } };
      const nameRequired = { status: 400, body: { error: 'name is required' } };

      const created = await call(samples, { method: 'POST', body: { name: 'first' } });
      expect(created).toMatchObject({
        status: 201,
        body: {
          id: expect.anything(),
          name: 'first',
          createdAt: expect.any(String),
          updatedAt: expect.any(String),
        },
      });
      const { id } = Object(created.body);
      const sample = `${samples}/${id}`;

      expect(await call(samples, { method: 'POST', body: {} })).toMatchObject(nameRequired);
      expect(await call(samples, { method: 'POST', body: { name: ' ' } })).toMatchObject(
        nameRequired
      );
      expect(await call(samples, { method: 'POST' })).toMatchObject(nameRequired);
      expect((await call(samples)).body).toContainEqual(expect.objectContaining({ id }));
      expect(await call(sample)).toMatchObject({ status: 200, body: { id, name: 'first' } });
      expect(await call(sample, { method: 'PUT', body: { name: 'second' } })).toMatchObject({
        status: 200,
        body: { id, name: 'second' },
      });
      expect((await call(sample, { method: 'DELETE' })).status).toBe(204);
      expect(await call(sample)).toMatchObject(notFound);
      for (const malformed of ['nope', '1abc', '99999999999999999999']) {
        expect(await call(`${samples}/${malformed}`)).toMatchObject(notFound);
      }
    });
  }
);
