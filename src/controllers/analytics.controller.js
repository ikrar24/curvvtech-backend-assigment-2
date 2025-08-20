import { Device } from '../models/Device.js';
export const summary = async (req, res, next) => {
  try {
    // simulate expensive query
    const total = await Device.countDocuments();
    const online = await Device.countDocuments({ status: 'online' });
    const offline = total - online;
    const data = { total, online, offline, ts: new Date().toISOString() };
    res.json({ analytics: data });
  } catch (e) { next(e); }
};
