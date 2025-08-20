import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { TokenBlacklist } from '../models/TokenBlacklist.js';

export const auth = (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: { code: 'NO_TOKEN', message: 'Missing access token' }});
  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET);
    req.user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ error: { code: 'INVALID_TOKEN', message: 'Invalid/expired token' }});
  }
};

export const verifyRefreshNotBlacklisted = async (token) => {
  const found = await TokenBlacklist.findOne({ token });
  if (found) throw Object.assign(new Error('Token revoked'), { status: 401, code: 'TOKEN_REVOKED' });
};
