import type { ProjectOptions } from '../options.js';
import type { GeneratedFile } from '../render.js';

const mongoUserModel = `import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true },
);

export const User = mongoose.model('User', userSchema);
`;

const sqlUserModel = `import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

export const User = sequelize.define('User', {
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  passwordHash: { type: DataTypes.STRING, allowNull: false },
});
`;

const authController = (isMongo: boolean): string => `import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/user.model.js';

const isDuplicateEmail = (error) => ${
  isMongo ? 'error.code === 11000' : "error.name === 'SequelizeUniqueConstraintError'"
};

// Anything that isn't a string becomes '', so it can't reach a database query.
const readCredentials = (body) => ({
  email: typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '',
  password: typeof body?.password === 'string' ? body.password : '',
});

// Never send the password hash to the client.
const toPublicUser = (user) => ({ id: user.id, email: user.email });

export const register = async (req, res) => {
  const { email, password } = readCredentials(req.body);
  if (!email || email.length > 255) {
    res.status(400).json({ error: 'email is required and can have at most 255 characters' });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: 'password must have at least 8 characters' });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  try {
    const user = await User.create({ email, passwordHash });
    res.status(201).json(toPublicUser(user));
  } catch (error) {
    if (!isDuplicateEmail(error)) throw error;
    res.status(409).json({ error: 'Email already registered' });
  }
};

export const login = async (req, res) => {
  const { email, password } = readCredentials(req.body);
  const user = await User.findOne(${isMongo ? '{ email }' : '{ where: { email } }'});
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }
  const token = jwt.sign({ sub: String(user.id) }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
  res.json({ token });
};

export const getCurrentUser = async (req, res) => {
  const user = await User.${isMongo ? 'findById' : 'findByPk'}(req.userId);
  if (!user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  res.json(toPublicUser(user));
};
`;

const authRoutes = `import { Router } from 'express';
import { getCurrentUser, login, register } from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/require-auth.js';

export const authRouter = Router();

authRouter.post('/register', register);
authRouter.post('/login', login);
authRouter.get('/me', requireAuth, getCurrentUser);
`;

const requireAuth = `import jwt from 'jsonwebtoken';

// Put this before any route that needs a logged-in user. It sets req.userId.
export const requireAuth = (req, res, next) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  try {
    if (scheme !== 'Bearer') throw new Error('Missing bearer token');
    req.userId = jwt.verify(token, process.env.JWT_SECRET).sub;
  } catch {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  next();
};
`;

export const renderAuth = ({ auth, database }: ProjectOptions): GeneratedFile[] => {
  if (!auth) return [];
  const isMongo = database === 'mongodb';
  return [
    { path: 'src/models/user.model.js', content: isMongo ? mongoUserModel : sqlUserModel },
    { path: 'src/controllers/auth.controller.js', content: authController(isMongo) },
    { path: 'src/routes/auth.routes.js', content: authRoutes },
    { path: 'src/middleware/require-auth.js', content: requireAuth },
  ];
};
