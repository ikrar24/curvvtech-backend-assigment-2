import { Router } from 'express';
import { register, login, refresh, logout } from '../controllers/auth.controller.js';
import { authLimiter } from '../middlewares/rateLimit.js';
const r = Router();
r.post('/register', authLimiter, register);
r.post('/login', authLimiter, login);
r.post('/refresh', authLimiter, refresh);
r.post('/logout', authLimiter, logout);
export default r;
