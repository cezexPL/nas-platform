import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://nas:nas_secret@localhost:5432/nas_platform',
  max: 10,
  idleTimeoutMillis: 30000,
});
