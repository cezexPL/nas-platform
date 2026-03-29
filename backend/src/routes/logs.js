import { Router } from 'express';
import { pool } from '../services/db.js';

export const logsRouter = Router();

// Get logs for a process
logsRouter.get('/process/:processId', async (req, res) => {
  try {
    const { processId } = req.params;
    const limit = Math.min(parseInt(req.query.limit) || 100, 500);
    const offset = parseInt(req.query.offset) || 0;

    const result = await pool.query(
      `SELECT * FROM process_logs
       WHERE process_id = $1
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [processId, limit, offset]
    );

    res.json(result.rows);
  } catch (err) {
    console.error('[LOGS] Get error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get logs for a company (all processes)
logsRouter.get('/company/:companyId', async (req, res) => {
  try {
    const { companyId } = req.params;
    const limit = Math.min(parseInt(req.query.limit) || 100, 500);

    const result = await pool.query(
      `SELECT pl.*, p.name as process_name, p.type as process_type
       FROM process_logs pl
       JOIN processes p ON p.id = pl.process_id
       WHERE p.company_id = $1
       ORDER BY pl.created_at DESC
       LIMIT $2`,
      [companyId, limit]
    );

    res.json(result.rows);
  } catch (err) {
    console.error('[LOGS] Company logs error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});
