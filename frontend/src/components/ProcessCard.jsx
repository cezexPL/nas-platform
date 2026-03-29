import { Link } from 'react-router-dom';

const ICONS = {
  target: '🎯',
  share: '📡',
  chart: '📊',
  cog: '⚙️',
};

const STATUS_COLORS = {
  active: 'var(--accent)',
  paused: 'var(--warning)',
  completed: 'var(--info)',
  failed: 'var(--error)',
  pending: 'var(--text-dim)',
};

const styles = {
  card: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 6,
    padding: '1.25rem',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    textDecoration: 'none',
    display: 'block',
    color: 'var(--text)',
  },
  top: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '0.75rem',
  },
  iconName: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  icon: {
    fontSize: '1.3rem',
  },
  name: {
    fontFamily: 'var(--font-mono)',
    fontWeight: 600,
    fontSize: '1rem',
  },
  status: (status) => ({
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    padding: '2px 8px',
    borderRadius: 3,
    background: `${STATUS_COLORS[status] || 'var(--text-dim)'}20`,
    color: STATUS_COLORS[status] || 'var(--text-dim)',
    border: `1px solid ${STATUS_COLORS[status] || 'var(--text-dim)'}40`,
  }),
  desc: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    lineHeight: 1.5,
    marginBottom: '0.75rem',
  },
  meta: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    color: 'var(--text-dim)',
  },
};

export default function ProcessCard({ process, linkTo }) {
  const icon = ICONS[process.icon] || ICONS.cog;

  return (
    <Link
      to={linkTo || `/process/${process.id}`}
      style={styles.card}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'var(--accent)';
        e.currentTarget.style.boxShadow = '0 0 20px var(--accent-dim)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'var(--border)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      <div style={styles.top}>
        <div style={styles.iconName}>
          <span style={styles.icon}>{icon}</span>
          <span style={styles.name}>{process.catalog_name || process.name}</span>
        </div>
        <span style={styles.status(process.status)}>{process.status}</span>
      </div>
      <div style={styles.desc}>
        {process.catalog_description || process.description || ''}
      </div>
      <div style={styles.meta}>
        type: {process.type} | created: {new Date(process.created_at).toLocaleDateString('pl-PL')}
      </div>
    </Link>
  );
}
