import { type ProjectOptions, toDatabaseName } from '../options.js';
import type { GeneratedFile, RenderSecrets } from '../render.js';

const databaseLines = ({ database, name }: ProjectOptions): string[] => {
  const databaseName = toDatabaseName(name);
  if (database === 'none') return [];
  if (database === 'mongodb') return [`MONGODB_URI=mongodb://127.0.0.1:27017/${databaseName}`];
  const { port, user, password } =
    database === 'postgres'
      ? { port: 5432, user: 'postgres', password: 'postgres' }
      : { port: 3306, user: 'root', password: 'root' };
  return [
    'DB_HOST=127.0.0.1',
    `DB_PORT=${port}`,
    `DB_NAME=${databaseName}`,
    `DB_USER=${user}`,
    `DB_PASSWORD=${password}`,
  ];
};

export const renderEnv = (
  options: ProjectOptions,
  { jwtSecret }: RenderSecrets
): GeneratedFile[] => {
  const contentWith = (secret: string): string => {
    const lines = [
      'NODE_ENV=development',
      'PORT=3000',
      ...databaseLines(options),
      ...(options.auth ? [`JWT_SECRET=${secret}`, 'JWT_EXPIRES_IN=1d'] : []),
    ];
    return `${lines.join('\n')}\n`;
  };
  return [
    { path: '.env', content: contentWith(jwtSecret) },
    { path: '.env.example', content: contentWith('change-me') },
  ];
};
