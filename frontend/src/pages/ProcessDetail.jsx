import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Header from '../components/Header.jsx';
import LogStream from '../components/LogStream.jsx';
import { useSSE } from '../hooks/useSSE.js';
import { api } from '../hooks/useApi.js';

const STATUS_COLORS = {
  active: 'var(--accent)',
  paused: 'var(--warning)',
  completed: 'var(--info)',
  failed: 'var(--error)',
  pending: 'var(--text-dim)',
};

const TASK_STATUS_COLORS = {
  completed: 'var(--accent)',
  pending: 'var(--warning)',
  failed: 'var(--error)',
  running: 'var(--info)',
};

const styles = {
  page: {
    minHeight: '100vh',
    background: 'var(--bg)',
  },
  content: {
    maxWidth: 1000,
    margin: '0 auto',
    padding: '2rem 1.5rem',
  },
  breadcrumb: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.8rem',
    color: 'var(--text-dim)',
    marginBottom: '1.5rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  topSection: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '2rem',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  processName: {
    fontSize: '1.5rem',
    fontWeight: 700,
    marginBottom: '0.25rem',
  },
  processType: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.85rem',
    color: 'var(--text-dim)',
  },
  statusBadge: (status) => ({
    fontFamily: 'var(--font-mono)',
    fontSize: '0.85rem',
    padding: '6px 16px',
    borderRadius: 4,
    background: `${STATUS_COLORS[status] || 'var(--text-dim)'}15`,
    color: STATUS_COLORS[status] || 'var(--text-dim)',
    border: `1px solid ${STATUS_COLORS[status] || 'var(--text-dim)'}40`,
  }),
  actions: {
    display: 'flex',
    gap: '0.75rem',
    marginBottom: '2rem',
  },
  actionBtn: (variant) => ({
    fontFamily: 'var(--font-mono)',
    fontSize: '0.8rem',
    padding: '8px 16px',
    borderRadius: 4,
    cursor: 'pointer',
    border: '1px solid',
    background: 'none',
    transition: 'all 0.2s',
    ...(variant === 'primary'
      ? { borderColor: 'var(--accent)', color: 'var(--accent)' }
      : variant === 'danger'
        ? { borderColor: 'var(--error)', color: 'var(--error)' }
        : { borderColor: 'var(--border)', color: 'var(--text-muted)' }),
  }),
  section: {
    marginBottom: '2rem',
  },
  sectionTitle: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.85rem',
    color: 'var(--accent)',
    marginBottom: '1rem',
  },
  taskList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  task: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 4,
    padding: '0.75rem 1rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.85rem',
  },
  taskTitle: {
    color: 'var(--text)',
    flex: 1,
  },
  taskStatus: (status) => ({
    fontSize: '0.75rem',
    padding: '2px 8px',
    borderRadius: 3,
    color: TASK_STATUS_COLORS[status] || 'var(--text-dim)',
    background: `${TASK_STATUS_COLORS[status] || 'var(--text-dim)'}15`,
    flexShrink: 0,
    marginLeft: '1rem',
  }),
  configBox: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 4,
    padding: '1rem',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    whiteSpace: 'pre-wrap',
  },
  empty: {
    fontFamily: 'var(--font-mono)',
    color: 'var(--text-dim)',
    padding: '1rem',
    textAlign: 'center',
  },
  loading: {
    fontFamily: 'var(--font-mono)',
    color: 'var(--text-dim)',
    padding: '3rem',
    textAlign: 'center',
  },
};

export default function ProcessDetail() {
  const { id } = useParams();
  const companyId = localStorage.getItem('nas_company_id');
  const [process, setProcess] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [processLogs, setProcessLogs] = useState([]);
  const { logs: liveLogs, connected } = useSSE(companyId);

  useEffect(() => {
    api.getProcess(id).then(setProcess).catch(console.error);
    api.getProcessTasks(id).then(setTasks).catch(console.error);
    api.getProcessLogs(id).then((data) => {
      setProcessLogs(data.reverse());
    }).catch(console.error);
  }, [id]);

  // Filter live logs for this process
  const filteredLive = liveLogs.filter(
    (l) => l.process_id === id
  );

  const allLogs = [
    ...processLogs,
    ...filteredLive.filter(
      (l) => !processLogs.some((pl) => pl.id === l.id)
    ),
  ];

  const handleStatusChange = async (status) => {
    try {
      const updated = await api.updateProcessStatus(id, status);
      setProcess((prev) => ({ ...prev, ...updated }));
    } catch (err) {
      console.error('Status update failed:', err);
    }
  };

  if (!process) {
    return (
      <div style={styles.page}>
        <Header companyId={companyId} />
        <div style={styles.loading}>Ładowanie procesu...</div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <Header companyId={companyId} />
      <div style={styles.content}>
        <div style={styles.breadcrumb}>
          <Link to="/dashboard" style={{ color: 'var(--accent)' }}>dashboard</Link>
          <span>/</span>
          <span>{process.name}</span>
        </div>

        <div style={styles.topSection}>
          <div>
            <div style={styles.processName}>{process.catalog_name || process.name}</div>
            <div style={styles.processType}>type: {process.type} | id: {process.id.substring(0, 8)}</div>
          </div>
          <span style={styles.statusBadge(process.status)}>{process.status}</span>
        </div>

        <div style={styles.actions}>
          {process.status === 'active' && (
            <button style={styles.actionBtn('default')} onClick={() => handleStatusChange('paused')}>
              pause
            </button>
          )}
          {process.status === 'paused' && (
            <button style={styles.actionBtn('primary')} onClick={() => handleStatusChange('active')}>
              resume
            </button>
          )}
          {['active', 'paused'].includes(process.status) && (
            <button style={styles.actionBtn('danger')} onClick={() => handleStatusChange('completed')}>
              stop
            </button>
          )}
        </div>

        <div style={styles.section}>
          <div style={styles.sectionTitle}>{'// Taski'}</div>
          {tasks.length === 0 ? (
            <div style={styles.empty}>Brak tasków</div>
          ) : (
            <div style={styles.taskList}>
              {tasks.map((task) => (
                <div key={task.id} style={styles.task}>
                  <span style={styles.taskTitle}>{task.title}</span>
                  <span style={styles.taskStatus(task.status)}>{task.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={styles.section}>
          <div style={styles.sectionTitle}>{'// Logi procesu'}</div>
          <LogStream logs={allLogs} connected={connected} />
        </div>

        <div style={styles.section}>
          <div style={styles.sectionTitle}>{'// Konfiguracja'}</div>
          <div style={styles.configBox}>
            {JSON.stringify(process.config, null, 2)}
          </div>
        </div>
      </div>
    </div>
  );
}
