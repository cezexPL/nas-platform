import { Router } from 'express';
import { pool } from '../services/db.js';

export const companiesRouter = Router();

// Get company by ID
companiesRouter.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'SELECT id, name, slug, email, plan, created_at FROM companies WHERE id = $1',
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Company not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('[COMPANIES] Get error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get company by slug
companiesRouter.get('/slug/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    const result = await pool.query(
      'SELECT id, name, slug, email, plan, created_at FROM companies WHERE slug = $1',
      [slug]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Company not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('[COMPANIES] Get by slug error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update company
companiesRouter.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, plan } = req.body;

    const fields = [];
    const values = [];
    let idx = 1;

    if (name) { fields.push(`name = $${idx++}`); values.push(name); }
    if (plan) { fields.push(`plan = $${idx++}`); values.push(plan); }

    if (fields.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    values.push(id);
    const result = await pool.query(
      `UPDATE companies SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Company not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('[COMPANIES] Update error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});
