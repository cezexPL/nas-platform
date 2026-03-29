import { Router } from 'express';
import { addClient } from '../services/sse.js';
import { pool } from '../services/db.js';

export const streamRouter = Router();

// SSE stream for company activity
streamRouter.get('/:companyId', async (req, res) => {
  const { companyId } = req.params;

  // Verify company exists
  const check = await pool.query('SELECT id FROM companies WHERE id = $1', [companyId]);
  if (check.rowCount === 0) {
    return res.status(404).json({ error: 'Company not found' });
  }

  // Set SSE headers
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'X-Accel-Buffering': 'no',
  });

  // Send initial connection event
  res.write(`event: connected\ndata: ${JSON.stringify({ companyId })}\n\n`);

  // Send recent logs as history (last 50)
  try {
    const logs = await pool.query(
      `SELECT pl.*, p.name as process_name, p.type as process_type
       FROM process_logs pl
       JOIN processes p ON p.id = pl.process_id
       WHERE p.company_id = $1
       ORDER BY pl.created_at DESC
       LIMIT 50`,
      [companyId]
    );

    // Send in chronological order
    const reversed = logs.rows.reverse();
    for (const log of reversed) {
      res.write(`event: log\ndata: ${JSON.stringify(log)}\n\n`);
    }
  } catch (err) {
    console.error('[STREAM] Error fetching log history:', err);
  }

  // Register client for live updates
  addClient(companyId, res);

  // Keep-alive ping every 30s
  const keepAlive = setInterval(() => {
    res.write(':ping\n\n');
  }, 30000);

  req.on('close', () => {
    clearInterval(keepAlive);
  });
});
