import type { ProjectOptions } from '../options.js';
import type { GeneratedFile } from '../render.js';

const connect = `
try {
  await connectDatabase();
} catch (error) {
  console.error('Could not connect to the database. Check the settings in .env.', error);
  process.exit(1);
}
`;

const server = (hasDatabase: boolean): string => `import './config/env.js';
import { app } from './app.js';
${hasDatabase ? "import { connectDatabase } from './config/database.js';\n" : ''}
const port = process.env.PORT || 3000;
${hasDatabase ? connect : ''}
app.listen(port, (error) => {
  if (error) {
    console.error(
      error.code === 'EADDRINUSE'
        ? \`Port \${port} is already in use. Set a different PORT in .env.\`
        : error,
    );
    process.exit(1);
  }
  console.log(\`Server running at http://localhost:\${port}\`);
});
`;

const app = `import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { errorHandler } from './middleware/error-handler.js';
import { notFound } from './middleware/not-found.js';
import { router } from './routes/index.js';

export const app = express();

app.use(helmet());
app.use(cors());
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}
app.use(express.json());

app.use('/api', router);

// These two come last: they handle whatever the routes above didn't.
app.use(notFound);
app.use(errorHandler);
`;

const env = `// Loads the variables in .env into process.env.
// server.js imports this file first, so every other file can read them.
import 'dotenv/config';
`;

const routes = (hasDatabase: boolean, auth: boolean): string => `import { Router } from 'express';
import { getHealth } from '../controllers/health.controller.js';
${auth ? "import { authRouter } from './auth.routes.js';\n" : ''}${
  hasDatabase ? "import { samplesRouter } from './samples.routes.js';\n" : ''
}
export const router = Router();

router.get('/health', getHealth);
${hasDatabase ? "router.use('/samples', samplesRouter);\n" : ''}${
  auth ? "router.use('/auth', authRouter);\n" : ''
}`;

const healthController = `export const getHealth = (req, res) => {
  res.json({ status: 'ok' });
};
`;

const notFound = `export const notFound = (req, res) => {
  res.status(404).json({ error: 'Not found' });
};
`;

const errorHandler = `// Express knows this is an error handler because it has four parameters.
// Errors thrown in a controller, async ones included, end up here.
export const errorHandler = (error, req, res, _next) => {
  const status = error.status ?? 500;
  if (status < 500) {
    res.status(status).json({ error: error.message });
    return;
  }

  console.error(error);
  const isProduction = process.env.NODE_ENV === 'production';
  res.status(status).json({ error: isProduction ? 'Internal server error' : error.message });
};
`;

export const renderBase = ({ database, auth }: ProjectOptions): GeneratedFile[] => [
  { path: 'src/server.js', content: server(database !== 'none') },
  { path: 'src/app.js', content: app },
  { path: 'src/config/env.js', content: env },
  { path: 'src/routes/index.js', content: routes(database !== 'none', auth) },
  { path: 'src/controllers/health.controller.js', content: healthController },
  { path: 'src/middleware/not-found.js', content: notFound },
  { path: 'src/middleware/error-handler.js', content: errorHandler },
];
