import { spawn } from 'node:child_process';
import type { PackageManager } from './options.js';

export class InstallError extends Error {
  /** What the package manager printed. */
  readonly output: string;

  constructor(message: string, output = '') {
    super(message);
    this.output = output;
  }
}

// npm and pnpm are .cmd scripts on Windows, which only a shell can run. The shell gets one string,
// because Node prints a deprecation warning for a shell with separate arguments.
const spawnInstall = (packageManager: PackageManager, cwd: string) =>
  process.platform === 'win32'
    ? spawn(`${packageManager} install`, { cwd, shell: true, stdio: ['ignore', 'pipe', 'pipe'] })
    : spawn(packageManager, ['install'], { cwd, stdio: ['ignore', 'pipe', 'pipe'] });

export const installDependencies = (dir: string, packageManager: PackageManager): Promise<void> =>
  new Promise((resolve, reject) => {
    const child = spawnInstall(packageManager, dir);
    let output = '';
    const collect = (chunk: string): void => {
      output += chunk;
    };
    child.stdout.setEncoding('utf8').on('data', collect);
    child.stderr.setEncoding('utf8').on('data', collect);
    child.on('error', (error) => reject(new InstallError(error.message, `${error.message}\n`)));
    child.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new InstallError(`${packageManager} install exited with code ${code}`, output));
    });
  });
