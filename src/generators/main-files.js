import fs from 'fs';
import path from 'path';

export async function generateMainFiles(projectDir, answers) {
  // Main server and app files
  fs.writeFileSync(
    path.join(projectDir, 'src', 'server.js'),
    getServerFileContent()
  );
  fs.writeFileSync(
    path.join(projectDir, 'src', 'app.js'),
    getAppFileContent()
  );
  fs.mkdirSync(path.join(projectDir, 'src', 'config'), { recursive: true });
  fs.writeFileSync(
    path.join(projectDir, 'src', 'config', 'db.js'),
    getConfigFileContent(answers)
  );

  // Routes
  fs.mkdirSync(path.join(projectDir, 'src', 'routes'), { recursive: true });
  fs.writeFileSync(
    path.join(projectDir, 'src', 'routes', 'index.js'),
    getRoutesIndexContent(answers)
  );

  // Controllers
  fs.mkdirSync(path.join(projectDir, 'src', 'controllers'), { recursive: true });
  fs.writeFileSync(
    path.join(projectDir, 'src', 'controllers', 'index.js'),
    getControllerContent(answers)
  );

  // Auth scaffolding
  if (answers.includeAuth && answers.authType && answers.authType !== 'None') {
    fs.mkdirSync(path.join(projectDir, 'src', 'middleware'), { recursive: true });
    fs.writeFileSync(
      path.join(projectDir, 'src', 'middleware', 'middleware.js'),
      getAuthFileContent(answers)
    );
  }

  // Testing
  if (answers.includeTesting && answers.testingFramework && answers.testingFramework !== 'None') {
    fs.mkdirSync(path.join(projectDir, 'tests'), { recursive: true });
    fs.writeFileSync(
      path.join(projectDir, 'tests', 'app.test.js'),
      getSampleTestFileContent(answers)
    );
  }

  // Database
  if (answers.database && answers.database !== 'None') {
    fs.mkdirSync(path.join(projectDir, 'src', 'models'), { recursive: true });
    fs.writeFileSync(
      path.join(projectDir, 'src', 'models', 'sample-model.js'),
      getSampleModelFileContent(answers)
    );
  }
}

function getServerFileContent() {
  return `import app from './app.js';

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log('Server running on port ' + PORT);
});
`;
}

function getAppFileContent() {
  return `import express from 'express';
import routes from './routes/index.js';

const app = express();

app.use(express.json());

app.use('/api', routes);

export default app;
`;
}

function getConfigFileContent(answers) {
  if (answers.database === 'MongoDB') {
    return `import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(\`MongoDB Connected: \${conn.connection.host}\`);
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

export default connectDB;
`;
  }

  if (answers.database === 'PostgreSQL') {
    return `import { Sequelize } from 'sequelize';

const sequelize = new Sequelize(
  process.env.POSTGRES_DB,
  process.env.POSTGRES_USERNAME,
  process.env.POSTGRES_PASSWORD,
  {
    host: process.env.POSTGRES_HOST,
    port: process.env.POSTGRES_PORT,
    dialect: 'postgres',
    logging: false
  }
);

export default sequelize;
`;
  }

  if (answers.database === 'MySQL') {
    return `import { Sequelize } from 'sequelize';

const sequelize = new Sequelize(
  process.env.MYSQL_DB,
  process.env.MYSQL_USERNAME,
  process.env.MYSQL_PASSWORD,
  {
    host: process.env.MYSQL_HOST,
    port: process.env.MYSQL_PORT,
    dialect: 'mysql',
    logging: false
  }
);

export default sequelize;
`;
  }

  return '// No database configuration selected';
}

function getSampleModelFileContent(options) {
  if (options.database === 'MongoDB') {
    return `import mongoose from 'mongoose';

const SampleSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const Sample = mongoose.model('Sample', SampleSchema);

export default Sample;
`;
  }

  if (options.database === 'PostgreSQL' || options.database === 'MySQL') {
    return `import { DataTypes } from 'sequelize';
import sequelize from '../config/index.js';

const Sample = sequelize.define('Sample', {
  name: {
    id: { type: String, required: true },
    type: DataTypes.STRING,
    allowNull: false
  },
  createdAt: {
    id: { type: String, required: true },
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
});

export default Sample;
`;
  }

  return '// No database selected';
}

function getControllerContent(options) {
  // MongoDB (Mongoose)
  if (options.database === 'MongoDB') {
    return `import Sample from '../models/sample-model.js';

export const createSample = async (req, res) => {
  try {
    const sample = await Sample.create(req.body);
    res.status(201).json(sample);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const getAllSamples = async (req, res) => {
  try {
    const samples = await Sample.find();
    res.status(200).json(samples);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getSampleById = async (req, res) => {
  try {
    const sample = await Sample.findById(req.params.id);
    if (!sample) return res.status(404).json({ error: 'Not found' });
    res.status(200).json(sample);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateSample = async (req, res) => {
  try {
    const sample = await Sample.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!sample) return res.status(404).json({ error: 'Not found' });
    res.status(200).json(sample);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const removeSample = async (req, res) => {
  try {
    const sample = await Sample.findByIdAndDelete(req.params.id);
    if (!sample) return res.status(404).json({ error: 'Not found' });
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
`;
  }

  // SQL (Sequelize)
  if (options.database === 'PostgreSQL' || options.database === 'MySQL') {
    return `import Sample from '../models/sample-model.js';

export const createSample = async (req, res) => {
  try {
    const sample = await Sample.create(req.body);
    res.status(201).json(sample);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const getAllSamples = async (req, res) => {
  try {
    const samples = await Sample.findAll();
    res.status(200).json(samples);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getSampleById = async (req, res) => {
  try {
    const sample = await Sample.findByPk(req.params.id);
    if (!sample) return res.status(404).json({ error: 'Not found' });
    res.status(200).json(sample);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateSample = async (req, res) => {
  try {
    const [updated] = await Sample.update(req.body, { where: { id: req.params.id } });
    if (!updated) return res.status(404).json({ error: 'Not found' });
    const updatedSample = await Sample.findByPk(req.params.id);
    res.status(200).json(updatedSample);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const removeSample = async (req, res) => {
  try {
    const deleted = await Sample.destroy({ where: { id: req.params.id } });
    if (!deleted) return res.status(404).json({ error: 'Not found' });
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
`;
  }

  // Default: Welcome endpoint
  return `export const welcome = (req, res) => {
  res.status(200).json({
    message: 'Welcome to the API!',
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
};
`;
}

function getRoutesIndexContent(options) {
  // MongoDB (Mongoose) or SQL (Sequelize) CRUD routes
  if (options.database === 'MongoDB' || options.database === 'PostgreSQL' || options.database === 'MySQL') {
    return `import { Router } from 'express';
import * as sampleController from '../controllers/index.js';

const router = Router();

// CRUD routes for Sample model
router.post('/samples', sampleController.createSample);
router.get('/samples', sampleController.getAllSamples);
router.get('/samples/:id', sampleController.getSampleById);
router.put('/samples/:id', sampleController.updateSample);
router.delete('/samples/:id', sampleController.removeSample);

export default router;
`;
  }

  // Default: Welcome route
  return `import { Router } from 'express';
import * as homeController from '../controllers/index.js';

const router = Router();

router.get('/', homeController.welcome);

export default router;
`;
}


function getAuthFileContent(options) {
  // Simple JWT middleware example for beginners
  if (options.authType === 'JWT') {
    return `import jwt from 'jsonwebtoken';
export const authenticateJWT = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader) {
    const token = authHeader.split(' ')[1];
    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
      if (err) return res.sendStatus(403);
      req.user = user;
      next();
    });
  } else {
    res.sendStatus(401);
  }
};
`;
  }
  if (options.authType === 'passport') {
    return `import passport from 'passport';
import LocalStrategy from 'passport-local';
import jwt from 'jsonwebtoken';

passport.use(new LocalStrategy(async (username, password, done) => {
  try {
    const user = await User.findOne({ where: { username } });
    if (!user) return done(null, false);
    if (user.password !== password) return done(null, false);
    return done(null, user);
  } catch (err) {
    return done(err);
  }
}));

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err);
  }
});

export default passport;
`;
  }
}

function getSampleTestFileContent(options) {
  if (options.testingFramework === 'Jest') {
    return `describe('Sample Test', () => {
  it('should pass', () => {
    expect(true).toBe(true);
  });
});
`;
  }
  if (options.testingFramework === 'Mocha') {
    return `const assert = require('assert');
describe('Sample Test', function () {
  it('should pass', function () {
    assert.strictEqual(true, true);
  });
});
`;
  }
  return '// No testing framework selected';
}



