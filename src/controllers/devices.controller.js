import { Device } from '../models/Device.js';
import { Log } from '../models/Log.js';
import { invalidateKeys } from '../utils/cache.js';
import { io } from '../realtime/socket.js';

export const listDevices = async (req, res, next) => {
  try {
    const org = req.user?.org;
    const devices = await Device.find(org ? { organizationId: org } : {}).lean();
    res.json({ devices });
  } catch (e) { next(e); }
};

export const createDevice = async (req, res, next) => {
  try {
    const d = await Device.create({ ...req.body, organizationId: req.user?.org });
    await invalidateKeys(['devices:*']);
    res.status(201).json({ device: d });
  } catch (e) { next(e); }
};

export const updateDevice = async (req, res, next) => {
  try {
    const d = await Device.findByIdAndUpdate(req.params.id, req.body, { new: true });
    await invalidateKeys(['devices:*']);
    res.json({ device: d });
  } catch (e) { next(e); }
};

export const heartbeat = async (req, res, next) => {
  try {
    const d = await Device.findByIdAndUpdate(req.params.id, { status: 'online', lastHeartbeatAt: new Date() }, { new: true });
    await Log.create({ deviceId: d._id, message: 'heartbeat', level: 'info' });
    io().to(d.organizationId || '').emit('device:heartbeat', { deviceId: d._id, at: new Date().toISOString() });
    res.json({ ok: true });
  } catch (e) { next(e); }
};
