import { Router } from 'express';
import { pool } from '../services/db.js';
import { processQueue } from '../services/queue.js';
import { sendToCompany } from '../services/sse.js';

export const processesRouter = Router();

// List processes for a company
processesRouter.get('/company/:companyId', async (req, res) => {
  try {
    const { companyId } = req.params;
    const result = await pool.query(
      `SELECT p.*, pc.name as catalog_name, pc.icon, pc.description as catalog_description
       FROM processes p
       LEFT JOIN process_catalog pc ON pc.type = p.type
       WHERE p.company_id = $1
       ORDER BY p.created_at DESC`,
      [companyId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('[PROCESSES] List error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single process
processesRouter.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT p.*, pc.name as catalog_name, pc.icon, pc.description as catalog_description
       FROM processes p
       LEFT JOIN process_catalog pc ON pc.type = p.type
       WHERE p.id = $1`,
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Process not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('[PROCESSES] Get error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create and start a process
processesRouter.post('/', async (req, res) => {
  try {
    const { company_id, type, name, config } = req.body;

    if (!company_id || !type || !name) {
      return res.status(400).json({ error: 'company_id, type, and name are required' });
    }

    const result = await pool.query(
      `INSERT INTO processes (company_id, type, name, status, config)
       VALUES ($1, $2, $3, 'active', $4)
       RETURNING *`,
      [company_id, type, name, JSON.stringify(config || {})]
    );

    const process = result.rows[0];

    // Enqueue initial execution
    await processQueue.add('execute', {
      processId: process.id,
      companyId: company_id,
      type,
      config: config || {},
    });

    // Log the creation
    await pool.query(
      `INSERT INTO process_logs (process_id, message, level)
       VALUES ($1, $2, 'info')`,
      [process.id, `Proces "${name}" został uruchomiony`]
    );

    sendToCompany(company_id, 'log', {
      process_id: process.id,
      message: `Proces "${name}" został uruchomiony`,
      level: 'info',
      created_at: new Date().toISOString(),
    });

    res.status(201).json(process);
  } catch (err) {
    console.error('[PROCESSES] Create error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update process status
processesRouter.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const valid = ['active', 'paused', 'completed', 'failed', 'pending'];
    if (!valid.includes(status)) {
      return res.status(400).json({ error: `Invalid status. Must be: ${valid.join(', ')}` });
    }

    const result = await pool.query(
      'UPDATE processes SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Process not found' });
    }

    const process = result.rows[0];
    sendToCompany(process.company_id, 'process_update', {
      process_id: id,
      status,
    });

    res.json(result.rows[0]);
  } catch (err) {
    console.error('[PROCESSES] Update status error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});
