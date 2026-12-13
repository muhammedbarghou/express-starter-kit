import { spawn } from 'node:child_process';

export class InstallError extends Error {}

export const installDependencies = (dir: string): Promise<void> =>
  new Promise((resolve, reject) => {
    const child = spawn('npm', ['install'], {
      cwd: dir,
      stdio: 'inherit',
      // npm is a .cmd script on Windows, which only a shell can run.
      shell: process.platform === 'win32',
    });
    child.on('error', (error) => reject(new InstallError(error.message)));
    child.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new InstallError(`npm install exited with code ${code}`));
    });
  });
