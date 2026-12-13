import { spawn } from 'node:child_process';

export class InstallError extends Error {
  /** What npm printed. */
  readonly output: string;

  constructor(message: string, output = '') {
    super(message);
    this.output = output;
  }
}

// npm is a .cmd script on Windows, which only a shell can run. The shell gets one fixed string,
// because Node prints a deprecation warning for a shell with separate arguments.
const spawnNpmInstall = (cwd: string) =>
  process.platform === 'win32'
    ? spawn('npm install', { cwd, shell: true, stdio: ['ignore', 'pipe', 'pipe'] })
    : spawn('npm', ['install'], { cwd, stdio: ['ignore', 'pipe', 'pipe'] });

export const installDependencies = (dir: string): Promise<void> =>
  new Promise((resolve, reject) => {
    const child = spawnNpmInstall(dir);
    let output = '';
    const collect = (chunk: string): void => {
      output += chunk;
    };
    child.stdout.setEncoding('utf8').on('data', collect);
    child.stderr.setEncoding('utf8').on('data', collect);
    child.on('error', (error) => reject(new InstallError(error.message, `${error.message}\n`)));
    child.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new InstallError(`npm install exited with code ${code}`, output));
    });
  });
