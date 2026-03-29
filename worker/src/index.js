import { Worker } from 'bullmq';
import dotenv from 'dotenv';
import Redis from 'ioredis';
import { processExecutor } from './processors/execute.js';
import { logProcessor } from './processors/logs.js';

dotenv.config();

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

function createConnection() {
  return new Redis(REDIS_URL, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
  });
}

// Process execution worker
const execWorker = new Worker('process-execution', processExecutor, {
  connection: createConnection(),
  concurrency: 5,
  removeOnComplete: { count: 1000 },
  removeOnFail: { count: 500 },
});

execWorker.on('completed', (job) => {
  console.log(`[WORKER] Job ${job.id} completed for process ${job.data.processId}`);
});

execWorker.on('failed', (job, err) => {
  console.error(`[WORKER] Job ${job?.id} failed:`, err.message);
});

// Log processing worker
const logWorker = new Worker('process-logs', logProcessor, {
  connection: createConnection(),
  concurrency: 10,
});

console.log('[WORKER] NAS Worker started — listening for jobs');

// Graceful shutdown
const shutdown = async () => {
  console.log('[WORKER] Shutting down...');
  await execWorker.close();
  await logWorker.close();
  process.exit(0);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
