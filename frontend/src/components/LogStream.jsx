import { useRef, useEffect } from 'react';

const LEVEL_COLORS = {
  info: 'var(--text-muted)',
  success: 'var(--accent)',
  error: 'var(--error)',
  warning: 'var(--warning)',
  debug: 'var(--text-dim)',
};

const styles = {
  container: {
    background: 'var(--bg)',
    border: '1px solid var(--border)',
    borderRadius: 6,
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0.75rem 1rem',
    borderBottom: '1px solid var(--border)',
    background: 'var(--bg-card)',
  },
  title: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.8rem',
    color: 'var(--text-dim)',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: '50%',
    background: 'var(--accent)',
    animation: 'blink 2s ease-in-out infinite',
  },
  disconnected: {
    width: 6,
    height: 6,
    borderRadius: '50%',
    background: 'var(--error)',
  },
  body: {
    padding: '0.75rem 1rem',
    maxHeight: 400,
    overflowY: 'auto',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.8rem',
    lineHeight: 1.7,
  },
  line: {
    display: 'flex',
    gap: '0.5rem',
    opacity: 0,
    animation: 'fadeIn 0.2s ease forwards',
  },
  timestamp: {
    color: 'var(--text-dim)',
    flexShrink: 0,
    userSelect: 'none',
  },
  processName: {
    color: 'var(--info)',
    flexShrink: 0,
    fontWeight: 500,
  },
  message: (level) => ({
    color: LEVEL_COLORS[level] || 'var(--text)',
    wordBreak: 'break-word',
  }),
  empty: {
    color: 'var(--text-dim)',
    fontStyle: 'italic',
    padding: '2rem 0',
    textAlign: 'center',
  },
  clearBtn: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.7rem',
    color: 'var(--text-dim)',
    background: 'none',
    border: '1px solid var(--border)',
    borderRadius: 3,
    padding: '2px 8px',
    cursor: 'pointer',
  },
};

function formatTime(iso) {
  if (!iso) return '--:--:--';
  const d = new Date(iso);
  return d.toLocaleTimeString('pl-PL', { hour12: false });
}

export default function LogStream({ logs, connected, onClear }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs.length]);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.title}>
          <span style={connected ? styles.liveDot : styles.disconnected} />
          {connected ? 'LIVE STREAM' : 'DISCONNECTED'}
        </div>
        {onClear && logs.length > 0 && (
          <button style={styles.clearBtn} onClick={onClear}>clear</button>
        )}
      </div>
      <div style={styles.body}>
        {logs.length === 0 ? (
          <div style={styles.empty}>Oczekiwanie na logi...</div>
        ) : (
          logs.map((log, i) => (
            <div key={i} style={styles.line}>
              <span style={styles.timestamp}>[{formatTime(log.created_at)}]</span>
              {log.process_name && (
                <span style={styles.processName}>[{log.process_name}]</span>
              )}
              <span style={styles.message(log.level)}>{log.message}</span>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
