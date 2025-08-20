import { Router } from 'express';
import mongoose from 'mongoose';
import { redis } from '../config/redis.js';
import { metrics } from '../utils/metrics.js';
const r = Router();
r.get('/health', async (req,res)=>{
  const mongo = mongoose.connection.readyState === 1 ? 'up' : 'down';
  const redisOk = await redis.ping().then(()=> 'up').catch(()=> 'down');
  res.json({ status: 'ok', mongo, redis: redisOk });
});
r.get('/metrics', (req,res)=> res.json(metrics.snapshot()));
export default r;
