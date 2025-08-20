import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

let _io;
export const initIO = (server) => {
  _io = new Server(server, { cors: { origin: env.CORS_ORIGIN, methods: ['GET','POST'] } });
  _io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('no token'));
      const payload = jwt.verify(token, env.JWT_ACCESS_SECRET);
      socket.user = payload;
      socket.join(payload.org || '');
      next();
    } catch (e) { next(new Error('auth failed')); }
  });
  _io.on('connection', (socket) => {
    socket.emit('connected', { ok: true, at: new Date().toISOString() });
    socket.on('disconnect', () => {/* graceful */});
  });
  return _io;
};
export const io = () => _io;
