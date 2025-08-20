import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { TokenBlacklist } from '../models/TokenBlacklist.js';
import { verifyRefreshNotBlacklisted } from '../middlewares/auth.js';

const signAccess = (user) => jwt.sign({ sub: user._id, email: user.email, org: user.organizationId }, env.JWT_ACCESS_SECRET, { expiresIn: `${env.ACCESS_TOKEN_TTL_MIN}m` });
const signRefresh = (user) => jwt.sign({ sub: user._id }, env.JWT_REFRESH_SECRET, { expiresIn: `${env.REFRESH_TOKEN_TTL_DAYS}d` });

export const register = async (req, res, next) => {
  try {
    const user = await User.create(req.body);
    res.status(201).json({ user: { id: user._id, email: user.email } });
  } catch (e) { next(e); }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.compare(password))) return res.status(401).json({ error: { code: 'BAD_CREDENTIALS', message: 'Invalid email/password' }});
    const access = signAccess(user);
    const refresh = signRefresh(user);
    res.json({ access, refresh, expiresInMin: env.ACCESS_TOKEN_TTL_MIN });
  } catch (e) { next(e); }
};

export const refresh = async (req, res, next) => {
  try {
    const { refresh } = req.body;
    if (!refresh) return res.status(400).json({ error: { code: 'NO_REFRESH', message: 'Missing refresh token' }});
    await verifyRefreshNotBlacklisted(refresh);
    const payload = jwt.verify(refresh, env.JWT_REFRESH_SECRET);
    // rotate: revoke current
    const exp = new Date(payload.exp * 1000);
    await TokenBlacklist.create({ token: refresh, reason: 'rotated', expiresAt: exp });
    // issue new pair
    const user = await User.findById(payload.sub);
    const access = signAccess(user);
    const newRefresh = signRefresh(user);
    res.json({ access, refresh: newRefresh, expiresInMin: env.ACCESS_TOKEN_TTL_MIN });
  } catch (e) { next(e); }
};

export const logout = async (req, res, next) => {
  try {
    const { refresh } = req.body;
    if (refresh) {
      try {
        const payload = jwt.verify(refresh, env.JWT_REFRESH_SECRET);
        const exp = new Date(payload.exp * 1000);
        await TokenBlacklist.create({ token: refresh, reason: 'logout', expiresAt: exp });
      } catch {}
    }
    res.json({ ok: true });
  } catch (e) { next(e); }
};
