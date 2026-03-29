import { pool } from '../services/db.js';

export async function logProcessor(job) {
  const { processId, message, level, metadata } = job.data;

  await pool.query(
    `INSERT INTO process_logs (process_id, message, level, metadata)
     VALUES ($1, $2, $3, $4)`,
    [processId, message, level || 'info', JSON.stringify(metadata || {})]
  );
}
