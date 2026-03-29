import { Router } from 'express';
import { pool } from '../services/db.js';

export const catalogRouter = Router();

// List all available process types
catalogRouter.get('/', async (_req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM process_catalog WHERE active = true ORDER BY price_monthly ASC'
    );
    res.json(result.rows);
  } catch (err) {
    console.error('[CATALOG] List error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single catalog item
catalogRouter.get('/:type', async (req, res) => {
  try {
    const { type } = req.params;
    const result = await pool.query(
      'SELECT * FROM process_catalog WHERE type = $1',
      [type]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Process type not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('[CATALOG] Get error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});
