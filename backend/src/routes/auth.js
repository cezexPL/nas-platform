import { Router } from 'express';
import crypto from 'crypto';
import { pool } from '../services/db.js';

export const authRouter = Router();

// Request magic link
authRouter.post('/magic-link', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 15 * 60 * 1000); // 15 min

    const result = await pool.query(
      `UPDATE companies SET magic_token = $1, magic_token_expires = $2
       WHERE email = $3 RETURNING id, name, slug`,
      [token, expires, email]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Company not found with this email' });
    }

    // In production: send email via Resend/nodemailer
    // For MVP: return token directly
    console.log(`[AUTH] Magic link token for ${email}: ${token}`);

    res.json({
      message: 'Magic link sent',
      // Remove in production — exposed for development
      _dev_token: token,
      company: result.rows[0],
    });
  } catch (err) {
    console.error('[AUTH] Magic link error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Verify magic link
authRouter.post('/verify', async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) return res.status(400).json({ error: 'Token is required' });

    const result = await pool.query(
      `SELECT id, name, slug, email, plan FROM companies
       WHERE magic_token = $1 AND magic_token_expires > NOW()`,
      [token]
    );

    if (result.rowCount === 0) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    // Clear used token
    await pool.query(
      'UPDATE companies SET magic_token = NULL, magic_token_expires = NULL WHERE id = $1',
      [result.rows[0].id]
    );

    res.json({ company: result.rows[0] });
  } catch (err) {
    console.error('[AUTH] Verify error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});
