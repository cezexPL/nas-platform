import { Router } from 'express';
import { pool } from '../services/db.js';

export const tasksRouter = Router();

// Get tasks for a process
tasksRouter.get('/process/:processId', async (req, res) => {
  try {
    const { processId } = req.params;
    const result = await pool.query(
      'SELECT * FROM tasks WHERE process_id = $1 ORDER BY created_at DESC',
      [processId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('[TASKS] Get error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update task status
tasksRouter.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, result: taskResult } = req.body;

    const fields = [];
    const values = [];
    let idx = 1;

    if (status) { fields.push(`status = $${idx++}`); values.push(status); }
    if (taskResult) { fields.push(`result = $${idx++}`); values.push(JSON.stringify(taskResult)); }

    if (fields.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    values.push(id);
    const queryResult = await pool.query(
      `UPDATE tasks SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );

    if (queryResult.rowCount === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json(queryResult.rows[0]);
  } catch (err) {
    console.error('[TASKS] Update error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});
