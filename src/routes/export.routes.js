import { Router } from 'express';
import { startLogsExport, getJob } from '../controllers/export.controller.js';
import { auth } from '../middlewares/auth.js';
const r = Router();
r.post('/logs', auth, startLogsExport);
r.get('/jobs/:id', auth, getJob);
export default r;
