import http from 'http';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { initIO } from './realtime/socket.js';

const start = async () => {
  await connectDB();
  const app = createApp();
  const server = http.createServer(app);
  initIO(server);
  server.listen(env.PORT, ()=> console.log(`API on :${env.PORT}`));
};

start().catch((e)=> { console.error(e); process.exit(1); });
