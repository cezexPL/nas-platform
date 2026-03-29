import { Router } from 'express';
import { pool } from '../services/db.js';
import { processQueue } from '../services/queue.js';

export const onboardRouter = Router();

// Onboard a new company with selected processes
onboardRouter.post('/', async (req, res) => {
  const client = await pool.connect();

  try {
    const { name, email, description, selectedProcesses } = req.body;

    if (!name || !email || !selectedProcesses?.length) {
      return res.status(400).json({
        error: 'name, email, and selectedProcesses are required',
      });
    }

    // Generate slug from name
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    await client.query('BEGIN');

    // Create company
    const companyResult = await client.query(
      `INSERT INTO companies (name, slug, email)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [name, slug, email]
    );
    const company = companyResult.rows[0];

    // Create selected processes
    const createdProcesses = [];
    for (const processType of selectedProcesses) {
      // Get catalog info
      const catalogResult = await client.query(
        'SELECT * FROM process_catalog WHERE type = $1',
        [processType]
      );

      if (catalogResult.rowCount === 0) continue;

      const catalog = catalogResult.rows[0];
      const processResult = await client.query(
        `INSERT INTO processes (company_id, type, name, status, config)
         VALUES ($1, $2, $3, 'active', $4)
         RETURNING *`,
        [company.id, processType, catalog.name, JSON.stringify({ description: description || '' })]
      );

      const process = processResult.rows[0];
      createdProcesses.push(process);

      // Log the activation
      await client.query(
        `INSERT INTO process_logs (process_id, message, level)
         VALUES ($1, $2, 'info')`,
        [process.id, `Proces "${catalog.name}" aktywowany dla ${name}`]
      );

      // Enqueue initial execution
      await processQueue.add('execute', {
        processId: process.id,
        companyId: company.id,
        type: processType,
        config: { description: description || '' },
      });
    }

    await client.query('COMMIT');

    res.status(201).json({
      company,
      processes: createdProcesses,
    });
  } catch (err) {
    await client.query('ROLLBACK');

    if (err.code === '23505') {
      return res.status(409).json({ error: 'Company with this email or name already exists' });
    }

    console.error('[ONBOARD] Error:', err);
    res.status(500).json({ error: 'Internal server error' });
  } finally {
    client.release();
  }
});
