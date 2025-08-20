import { Router } from 'express';
import { sseStream } from '../controllers/realtime.controller.js';
const r = Router();
r.get('/sse', sseStream);
export default r;
