import { styleText } from 'node:util';

export type Logger = {
  info: (message: string) => void;
  success: (message: string) => void;
  warn: (message: string) => void;
  error: (message: string) => void;
};

export const createConsoleLogger = (): Logger => ({
  info: (message) => console.log(message),
  success: (message) => console.log(styleText('green', message)),
  warn: (message) => console.warn(styleText('yellow', message, { stream: process.stderr })),
  error: (message) => console.error(styleText('red', message, { stream: process.stderr })),
});
