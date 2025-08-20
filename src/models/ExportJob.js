import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  type: { type: String, enum: ['logs','usage'], required: true },
  status: { type: String, enum: ['queued','processing','done','failed'], default: 'queued' },
  params: Object,
  filePath: String,
  error: String
}, { timestamps: true });
export const ExportJob = mongoose.model('ExportJob', schema);
