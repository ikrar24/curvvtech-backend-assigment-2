import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import authRoutes from './routes/auth.routes.js';
import deviceRoutes from './routes/devices.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';
import exportRoutes from './routes/export.routes.js';
import healthRoutes from './routes/health.routes.js';
import realtimeRoutes from './routes/realtime.routes.js';
import { metrics } from './utils/metrics.js';

export const createApp = () => {
  const app = express();
  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
  app.use(express.json());
  app.use(cookieParser());
  app.use(morgan(':remote-addr :method :url :status :response-time ms'));
  app.use(metrics.middleware);

  app.use('/api/auth', authRoutes);
  app.use('/api/devices', deviceRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/export', exportRoutes);
  app.use('/api', healthRoutes);
  app.use('/api/realtime', realtimeRoutes);

  app.use((req, res)=> res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found' }}));
  return app;
};
