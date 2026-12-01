import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Profile from '../models/Profile.js';
import { signToken } from '../middleware/auth.js';
import { HttpError, wrap } from '../middleware/error.js';

const router = Router();
const publicUser = (u) => ({ id: String(u._id), name: u.name, email: u.email });
// Rejects objects such as {"$ne": null}, which would otherwise reach the query.
const text = (v) => (typeof v === 'string' ? v.trim() : '');

router.post('/register', wrap(async (req, res) => {
  const name = text(req.body.name);
  const email = text(req.body.email).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  if (!name || !/^\S+@\S+\.\S+$/.test(email)) throw new HttpError(400, 'Name and a valid email are required');
  if (password.length < 8) throw new HttpError(400, 'Password must be at least 8 characters');
  if (await User.findOne({ email })) throw new HttpError(409, 'Email already registered');

  const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 10) });
  await Profile.create({ user: user._id, skills: [] });
  res.status(201).json({ token: signToken(user._id), user: publicUser(user) });
}));

router.post('/login', wrap(async (req, res) => {
  const email = text(req.body.email).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, 'Wrong email or password');
  }
  res.json({ token: signToken(user._id), user: publicUser(user) });
}));

export default router;
