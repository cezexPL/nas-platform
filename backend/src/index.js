import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { pool } from './services/db.js';
import { redis } from './services/redis.js';
import { companiesRouter } from './routes/companies.js';
import { processesRouter } from './routes/processes.js';
import { catalogRouter } from './routes/catalog.js';
import { streamRouter } from './routes/stream.js';
import { onboardRouter } from './routes/onboard.js';
import { authRouter } from './routes/auth.js';
import { logsRouter } from './routes/logs.js';
import { tasksRouter } from './routes/tasks.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:3000' }));
app.use(express.json());

// Health check
app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    const redisPing = await redis.ping();
    res.json({ status: 'ok', db: 'connected', redis: redisPing });
  } catch (err) {
    res.status(503).json({ status: 'error', message: err.message });
  }
});

// Routes
app.use('/api/auth', authRouter);
app.use('/api/companies', companiesRouter);
app.use('/api/processes', processesRouter);
app.use('/api/catalog', catalogRouter);
app.use('/api/stream', streamRouter);
app.use('/api/onboard', onboardRouter);
app.use('/api/logs', logsRouter);
app.use('/api/tasks', tasksRouter);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[NAS-API] Running on port ${PORT}`);
});
