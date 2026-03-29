import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header.jsx';
import ProcessCard from '../components/ProcessCard.jsx';
import LogStream from '../components/LogStream.jsx';
import { useSSE } from '../hooks/useSSE.js';
import { api } from '../hooks/useApi.js';

const styles = {
  page: {
    minHeight: '100vh',
    background: 'var(--bg)',
  },
  content: {
    maxWidth: 1200,
    margin: '0 auto',
    padding: '2rem 1.5rem',
  },
  topBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  greeting: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.85rem',
    color: 'var(--text-dim)',
  },
  companyName: {
    fontSize: '1.5rem',
    fontWeight: 700,
    color: 'var(--text)',
  },
  stats: {
    display: 'flex',
    gap: '1.5rem',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.8rem',
  },
  stat: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.25rem',
  },
  statValue: {
    fontSize: '1.3rem',
    fontWeight: 700,
    color: 'var(--accent)',
  },
  statLabel: {
    color: 'var(--text-dim)',
    fontSize: '0.7rem',
  },
  section: {
    marginBottom: '2rem',
  },
  sectionTitle: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.85rem',
    color: 'var(--accent)',
    marginBottom: '1rem',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
    gap: '1rem',
  },
  empty: {
    fontFamily: 'var(--font-mono)',
    color: 'var(--text-dim)',
    padding: '2rem',
    textAlign: 'center',
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 6,
  },
  logoutBtn: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    color: 'var(--text-dim)',
    background: 'none',
    border: '1px solid var(--border)',
    borderRadius: 4,
    padding: '6px 12px',
    cursor: 'pointer',
  },
};

export default function Dashboard() {
  const navigate = useNavigate();
  const companyId = localStorage.getItem('nas_company_id');
  const companyName = localStorage.getItem('nas_company_name');
  const [processes, setProcesses] = useState([]);
  const { logs, connected, clearLogs } = useSSE(companyId);

  useEffect(() => {
    if (!companyId) {
      navigate('/onboarding');
      return;
    }

    api.getCompanyProcesses(companyId).then(setProcesses).catch(console.error);
  }, [companyId, navigate]);

  const activeCount = processes.filter((p) => p.status === 'active').length;
  const totalCount = processes.length;

  const handleLogout = () => {
    localStorage.removeItem('nas_company_id');
    localStorage.removeItem('nas_company_name');
    navigate('/');
  };

  return (
    <div style={styles.page}>
      <Header companyId={companyId} />
      <div style={styles.content}>
        <div style={styles.topBar}>
          <div>
            <div style={styles.greeting}>{'// Dashboard'}</div>
            <div style={styles.companyName}>{companyName || 'Moja firma'}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={styles.stats}>
              <div style={styles.stat}>
                <span style={styles.statValue}>{activeCount}</span>
                <span style={styles.statLabel}>aktywne</span>
              </div>
              <div style={styles.stat}>
                <span style={styles.statValue}>{totalCount}</span>
                <span style={styles.statLabel}>procesy</span>
              </div>
              <div style={styles.stat}>
                <span style={styles.statValue}>{logs.length}</span>
                <span style={styles.statLabel}>logi</span>
              </div>
            </div>
            <button style={styles.logoutBtn} onClick={handleLogout}>logout</button>
          </div>
        </div>

        <div style={styles.section}>
          <div style={styles.sectionTitle}>{'// Aktywne procesy'}</div>
          {processes.length === 0 ? (
            <div style={styles.empty}>Brak procesów. Aktywuj procesy w onboardingu.</div>
          ) : (
            <div style={styles.grid}>
              {processes.map((p) => (
                <ProcessCard key={p.id} process={p} />
              ))}
            </div>
          )}
        </div>

        <div style={styles.section}>
          <div style={styles.sectionTitle}>{'// Live Activity Stream'}</div>
          <LogStream logs={logs} connected={connected} onClear={clearLogs} />
        </div>
      </div>
    </div>
  );
}
