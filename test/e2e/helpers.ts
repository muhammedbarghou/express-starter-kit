import { spawn, type SpawnOptions } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

export type CommandOutput = { code: number; output: string };

const BIN = resolve('dist/bin.js');

// Vitest sets NODE_ENV=test, which would hide what a user's own shell does.
const userEnv = (extra: Record<string, string> = {}): NodeJS.ProcessEnv => ({
  ...process.env,
  NODE_ENV: undefined,
  ...extra,
});

const start = (command: string, args: string[], options: SpawnOptions) => {
  const child = spawn(command, args, { ...options, stdio: ['ignore', 'pipe', 'pipe'] });
  let output = '';
  child.stdout?.on('data', (chunk) => (output += chunk));
  child.stderr?.on('data', (chunk) => (output += chunk));
  const closed = new Promise<number>((done, fail) => {
    child.on('error', fail);
    child.on('close', (code) => done(code ?? -1));
  });
  return { child, closed, output: () => output };
};

const finish = async ({ closed, output }: ReturnType<typeof start>): Promise<CommandOutput> => {
  const code = await closed;
  return { code, output: output() };
};

export const runCli = (
  args: string[],
  cwd: string,
  env: Record<string, string> = {}
): Promise<CommandOutput> =>
  finish(start(process.execPath, [BIN, ...args], { cwd, env: userEnv(env) }));

export const runNpm = (args: string[], cwd: string): Promise<CommandOutput> =>
  finish(start('npm', args, { cwd, env: userEnv(), shell: process.platform === 'win32' }));

/** Runs the server until it exits by itself. */
export const runServer = (dir: string, env: Record<string, string>): Promise<CommandOutput> =>
  finish(start(process.execPath, ['src/server.js'], { cwd: dir, env: userEnv(env) }));

const freePort = async (): Promise<number> => {
  const server = createServer().listen(0);
  await once(server, 'listening');
  const address = server.address();
  server.close();
  await once(server, 'close');
  if (address === null || typeof address === 'string') throw new Error('No free port');
  return address.port;
};

export const startServer = async (
  dir: string,
  env: Record<string, string> = {}
): Promise<{ baseUrl: string; stop: () => Promise<void> }> => {
  const port = await freePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const server = start(process.execPath, ['src/server.js'], {
    cwd: dir,
    env: userEnv({ ...env, PORT: String(port) }),
  });
  const stop = async (): Promise<void> => {
    server.child.kill();
    await server.closed;
  };

  const deadline = Date.now() + 20_000;
  while (Date.now() < deadline && server.child.exitCode === null) {
    const response = await fetch(`${baseUrl}/api/health`).catch(() => undefined);
    if (response?.ok) return { baseUrl, stop };
    await sleep(100);
  }
  await stop();
  throw new Error(`The server did not become healthy:\n${server.output()}`);
};
