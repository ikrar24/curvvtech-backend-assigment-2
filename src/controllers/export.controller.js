import path from 'path';
import fs from 'fs';
import { createObjectCsvWriter } from 'csv-writer';
import { ExportJob } from '../models/ExportJob.js';
import { Log } from '../models/Log.js';
import { env } from '../config/env.js';

const delay = (ms) => new Promise(r => setTimeout(r, ms));

export const startLogsExport = async (req, res, next) => {
  try {
    const { from, to, format = 'csv' } = req.query;
    const job = await ExportJob.create({ type: 'logs', params: { from, to, format }});
    // "async" processing
    processLogsJob(job._id).catch(console.error);
    res.status(202).json({ jobId: job._id });
  } catch (e) { next(e); }
};

export const getJob = async (req, res, next) => {
  try {
    const job = await ExportJob.findById(req.params.id).lean();
    if (!job) return res.status(404).json({ error: { code: 'NO_JOB', message: 'Job not found' }});
    res.json(job);
  } catch (e) { next(e); }
};

async function processLogsJob(id) {
  let job = await ExportJob.findByIdAndUpdate(id, { status: 'processing' }, { new: true });
  try {
    await delay(1500);
    const from = job.params.from ? new Date(job.params.from) : new Date(Date.now() - 7*24*60*60*1000);
    const to = job.params.to ? new Date(job.params.to) : new Date();
    const logs = await Log.find({ ts: { $gte: from, $lte: to } }).lean();
    const fileBase = `export_${id}_${Date.now()}`;
    const outDir = path.join(process.cwd(), env.EXPORT_DIR);
    fs.mkdirSync(outDir, { recursive: true });
    const filePath = path.join(outDir, `${fileBase}.${job.params.format}`);
    if (job.params.format === 'json') {
      fs.writeFileSync(filePath, JSON.stringify(logs, null, 2));
    } else {
      const csvWriter = createObjectCsvWriter({
        path: filePath,
        header: [{id:'deviceId', title:'deviceId'},{id:'message', title:'message'},{id:'level', title:'level'},{id:'ts', title:'ts'}]
      });
      await csvWriter.writeRecords(logs.map(l => ({ deviceId: l.deviceId, message: l.message, level: l.level, ts: l.ts?.toISOString?.() || l.ts })));
    }
    job = await ExportJob.findByIdAndUpdate(id, { status: 'done', filePath: filePath.replace(process.cwd() + '/', '') }, { new: true });
    console.log(`[EMAIL] Export ready for job ${id}: ${job.filePath}`);
  } catch (e) {
    await ExportJob.findByIdAndUpdate(id, { status: 'failed', error: e.message });
  }
}
