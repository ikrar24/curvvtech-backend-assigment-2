import mongoose from 'mongoose';
const logSchema = new mongoose.Schema({
  deviceId: { type: mongoose.Types.ObjectId, ref: 'Device', index: true },
  message: String,
  level: { type: String, enum: ['info','warn','error'], default: 'info', index: true },
  ts: { type: Date, default: Date.now, index: true }
}, { timestamps: true });

logSchema.index({ deviceId: 1, ts: -1 });
export const Log = mongoose.model('Log', logSchema);
