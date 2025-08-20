import { redis } from '../config/redis.js';
import { logger } from './logger.js';

export const cacheMiddleware = (keyBuilder, ttlSec) => async (req, res, next) => {
  try {
    const key = keyBuilder(req);
    const hit = await redis.get(key);
    if (hit) {
      res.set('X-Cache', 'HIT');
      const payload = JSON.parse(hit);
      return res.json(payload);
    }
    res.sendJson = res.json;
    res.json = async (body) => {
      try { await redis.setex(key, ttlSec, JSON.stringify(body)); } catch (e) { logger.warn('Cache set failed'); }
      res.set('X-Cache', 'MISS');
      return res.sendJson(body);
    };
    next();
  } catch (e) {
    logger.warn('Cache read failed');
    next();
  }
};

export const invalidateKeys = async (patterns=[]) => {
  for (const p of patterns) {
    const stream = redis.scanStream({ match: p, count: 100 });
    stream.on('data', (keys) => { if (keys.length) redis.del(keys); });
  }
};
