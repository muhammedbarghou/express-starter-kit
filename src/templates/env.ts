import type { GeneratedFile } from '../render.js';

export const renderEnv = (): GeneratedFile[] => {
  const content = 'NODE_ENV=development\nPORT=3000\n';
  return [
    { path: '.env', content },
    { path: '.env.example', content },
  ];
};
