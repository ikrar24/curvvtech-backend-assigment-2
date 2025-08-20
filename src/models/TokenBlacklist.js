import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  token: { type: String, unique: true, index: true },
  reason: String,
  expiresAt: { type: Date, index: true }
}, { timestamps: true });
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const TokenBlacklist = mongoose.model('TokenBlacklist', schema);
