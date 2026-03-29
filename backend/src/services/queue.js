import { Queue } from 'bullmq';
import { createRedisConnection } from './redis.js';

const connection = createRedisConnection();

export const processQueue = new Queue('process-execution', { connection });
export const logQueue = new Queue('process-logs', { connection });
