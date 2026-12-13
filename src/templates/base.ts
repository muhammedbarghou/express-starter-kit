import type { GeneratedFile } from '../render.js';

const server = `import './config/env.js';
import { app } from './app.js';

const port = process.env.PORT || 3000;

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

const routes = `import { Router } from 'express';
import { getHealth } from '../controllers/health.controller.js';

export const router = Router();

router.get('/health', getHealth);
`;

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

export const renderBase = (): GeneratedFile[] => [
  { path: 'src/server.js', content: server },
  { path: 'src/app.js', content: app },
  { path: 'src/config/env.js', content: env },
  { path: 'src/routes/index.js', content: routes },
  { path: 'src/controllers/health.controller.js', content: healthController },
  { path: 'src/middleware/not-found.js', content: notFound },
  { path: 'src/middleware/error-handler.js', content: errorHandler },
];
