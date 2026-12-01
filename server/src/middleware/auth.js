import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { HttpError } from './error.js';

export const signToken = (userId) =>
  jwt.sign({ sub: String(userId) }, config.jwtSecret, { expiresIn: '7d' });

export function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) return next(new HttpError(401, 'Please log in'));
  try {
    req.userId = jwt.verify(token, config.jwtSecret).sub;
    return next();
  } catch {
    return next(new HttpError(401, 'Session expired, please log in again'));
  }
}
