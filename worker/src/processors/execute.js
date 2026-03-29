import { pool } from '../services/db.js';
import { leadHunterRun } from '../services/lead-hunter.js';
import { socialPilotRun } from '../services/social-pilot.js';
import { weeklyReportRun } from '../services/weekly-report.js';

const runners = {
  lead_hunter: leadHunterRun,
  social_pilot: socialPilotRun,
  weekly_report: weeklyReportRun,
};

async function addLog(processId, message, level = 'info', metadata = {}) {
  await pool.query(
    `INSERT INTO process_logs (process_id, message, level, metadata)
     VALUES ($1, $2, $3, $4)`,
    [processId, message, level, JSON.stringify(metadata)]
  );
}

async function addTask(processId, title, status = 'completed', result = {}) {
  await pool.query(
    `INSERT INTO tasks (process_id, title, status, result)
     VALUES ($1, $2, $3, $4)`,
    [processId, title, status, JSON.stringify(result)]
  );
}

export async function processExecutor(job) {
  const { processId, companyId, type, config } = job.data;

  console.log(`[EXECUTOR] Running ${type} for process ${processId}`);

  const runner = runners[type];
  if (!runner) {
    await addLog(processId, `Unknown process type: ${type}`, 'error');
    throw new Error(`Unknown process type: ${type}`);
  }

  try {
    await addLog(processId, `Rozpoczynam wykonanie procesu...`, 'info');

    await runner({ processId, companyId, config, addLog, addTask });

    await pool.query(
      'UPDATE processes SET last_run_at = NOW() WHERE id = $1',
      [processId]
    );

    await addLog(processId, `Wykonanie zakończone pomyślnie`, 'success');
  } catch (err) {
    await addLog(processId, `Błąd wykonania: ${err.message}`, 'error');

    await pool.query(
      'UPDATE processes SET status = $1 WHERE id = $2',
      ['failed', processId]
    );

    throw err;
  }
}
