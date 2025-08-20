import { Router } from 'express';
import { summary } from '../controllers/analytics.controller.js';
import { auth } from '../middlewares/auth.js';
import { cacheMiddleware } from '../utils/cache.js';
const r = Router();
r.get('/summary', auth, cacheMiddleware(()=> 'analytics:summary', 60*5), summary);
export default r;
