const ICONS = {
  target: '🎯',
  share: '📡',
  chart: '📊',
  cog: '⚙️',
};

const styles = {
  card: (selected) => ({
    background: selected ? 'var(--accent-dim)' : 'var(--bg-card)',
    border: `1px solid ${selected ? 'var(--accent)' : 'var(--border)'}`,
    borderRadius: 6,
    padding: '1.25rem',
    cursor: 'pointer',
    transition: 'all 0.2s',
    boxShadow: selected ? '0 0 20px var(--accent-dim)' : 'none',
  }),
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
  icon: { fontSize: '1.3rem' },
  name: {
    fontFamily: 'var(--font-mono)',
    fontWeight: 600,
    fontSize: '1rem',
    color: 'var(--text)',
  },
  price: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.85rem',
    color: 'var(--accent)',
    fontWeight: 600,
  },
  desc: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    lineHeight: 1.5,
    marginBottom: '0.75rem',
  },
  features: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
  },
  feature: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    color: 'var(--text-dim)',
    padding: '2px 0',
  },
  check: {
    color: 'var(--accent)',
    marginRight: '0.5rem',
  },
};

export default function CatalogCard({ item, selected, onToggle }) {
  const icon = ICONS[item.icon] || ICONS.cog;
  const features = typeof item.features === 'string' ? JSON.parse(item.features) : item.features;

  return (
    <div
      style={styles.card(selected)}
      onClick={() => onToggle(item.type)}
      onMouseEnter={(e) => {
        if (!selected) e.currentTarget.style.borderColor = 'var(--border-active)';
      }}
      onMouseLeave={(e) => {
        if (!selected) e.currentTarget.style.borderColor = 'var(--border)';
      }}
    >
      <div style={styles.top}>
        <div style={styles.iconName}>
          <span style={styles.icon}>{icon}</span>
          <span style={styles.name}>{item.name}</span>
        </div>
        <span style={styles.price}>{item.price_monthly} PLN/mies.</span>
      </div>
      <div style={styles.desc}>{item.description}</div>
      <ul style={styles.features}>
        {features.map((f, i) => (
          <li key={i} style={styles.feature}>
            <span style={styles.check}>{'>'}</span>
            {f}
          </li>
        ))}
      </ul>
    </div>
  );
}
