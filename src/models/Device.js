import mongoose from 'mongoose';
const deviceSchema = new mongoose.Schema({
  name: String,
  status: { type: String, enum: ['online','offline'], default: 'offline', index: true },
  lastHeartbeatAt: Date,
  organizationId: { type: String, index: true }
}, { timestamps: true });

deviceSchema.index({ organizationId: 1, status: 1 });
export const Device = mongoose.model('Device', deviceSchema);
