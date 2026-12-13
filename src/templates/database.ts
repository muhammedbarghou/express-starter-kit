import type { ProjectOptions } from '../options.js';
import type { GeneratedFile } from '../render.js';

const mongoConfig = `import mongoose from 'mongoose';

export const connectDatabase = async () => {
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
};
`;

const mysqlLocalLogin = `  dialectOptions: {
    // MySQL 8 logins need TLS or the server's public key. Fetching the key is only safe locally:
    // for a remote server, set \`ssl\` here instead.
    allowPublicKeyRetrieval: ['127.0.0.1', 'localhost'].includes(DB_HOST),
  },
`;

const sqlConfig = (dialect: 'postgres' | 'mysql'): string => `import { Sequelize } from 'sequelize';

const { DB_NAME, DB_USER, DB_PASSWORD, DB_HOST, DB_PORT } = process.env;

export const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
  host: DB_HOST,
  port: DB_PORT,
  dialect: '${dialect}',
  logging: false,
${dialect === 'mysql' ? mysqlLocalLogin : ''}});

export const connectDatabase = async () => {
  await sequelize.authenticate();
  // Creates missing tables. It never changes a table that already exists.
  await sequelize.sync();
};
`;

const mongoSampleModel = `import mongoose from 'mongoose';

const sampleSchema = new mongoose.Schema(
  { name: { type: String, required: true } },
  // virtuals adds \`id\` to JSON responses.
  { timestamps: true, toJSON: { virtuals: true } },
);

export const Sample = mongoose.model('Sample', sampleSchema);
`;

const sqlSampleModel = `import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

// Sequelize adds id, createdAt and updatedAt.
export const Sample = sequelize.define('Sample', {
  name: { type: DataTypes.TEXT, allowNull: false },
});
`;

const mongoFindSample = `import mongoose from 'mongoose';
import { Sample } from '../models/sample.model.js';

const findSample = async (id) => (mongoose.isValidObjectId(id) ? Sample.findById(id) : null);
`;

const sqlFindSample = `import { Sample } from '../models/sample.model.js';

const MAX_ID = 2147483647; // the largest value an INTEGER column can hold

const findSample = async (id) =>
  /^\\d+$/.test(id) && Number(id) <= MAX_ID ? Sample.findByPk(id) : null;
`;

const samplesController = (
  isMongo: boolean
): string => `${isMongo ? mongoFindSample : sqlFindSample}
// Returns the trimmed name, or undefined when it is missing or blank.
const readName = (body) =>
  typeof body?.name === 'string' ? body.name.trim() || undefined : undefined;

export const listSamples = async (req, res) => {
  res.json(await Sample.${isMongo ? 'find' : 'findAll'}());
};

export const createSample = async (req, res) => {
  const name = readName(req.body);
  if (!name) {
    res.status(400).json({ error: 'name is required' });
    return;
  }
  res.status(201).json(await Sample.create({ name }));
};

export const getSample = async (req, res) => {
  const sample = await findSample(req.params.id);
  if (!sample) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  res.json(sample);
};

export const updateSample = async (req, res) => {
  const name = readName(req.body);
  if (!name) {
    res.status(400).json({ error: 'name is required' });
    return;
  }
  const sample = await findSample(req.params.id);
  if (!sample) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  sample.name = name;
  await sample.save();
  res.json(sample);
};

export const deleteSample = async (req, res) => {
  const sample = await findSample(req.params.id);
  if (!sample) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  await sample.${isMongo ? 'deleteOne' : 'destroy'}();
  res.status(204).end();
};
`;

const samplesRoutes = `import { Router } from 'express';
import {
  createSample,
  deleteSample,
  getSample,
  listSamples,
  updateSample,
} from '../controllers/samples.controller.js';

export const samplesRouter = Router();

samplesRouter.get('/', listSamples);
samplesRouter.post('/', createSample);
samplesRouter.get('/:id', getSample);
samplesRouter.put('/:id', updateSample);
samplesRouter.delete('/:id', deleteSample);
`;

export const renderDatabase = ({ database }: ProjectOptions): GeneratedFile[] => {
  if (database === 'none') return [];
  const isMongo = database === 'mongodb';
  return [
    { path: 'src/config/database.js', content: isMongo ? mongoConfig : sqlConfig(database) },
    { path: 'src/models/sample.model.js', content: isMongo ? mongoSampleModel : sqlSampleModel },
    { path: 'src/controllers/samples.controller.js', content: samplesController(isMongo) },
    { path: 'src/routes/samples.routes.js', content: samplesRoutes },
  ];
};
