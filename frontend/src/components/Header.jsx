import { Link, useLocation } from 'react-router-dom';

const styles = {
  header: {
    borderBottom: '1px solid var(--border)',
    padding: '1rem 0',
    backdropFilter: 'blur(10px)',
    background: 'rgba(10, 10, 10, 0.9)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  inner: {
    maxWidth: 1200,
    margin: '0 auto',
    padding: '0 1.5rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    fontFamily: 'var(--font-mono)',
    fontSize: '1.1rem',
    fontWeight: 700,
    color: 'var(--accent)',
    textDecoration: 'none',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  prefix: {
    color: 'var(--text-dim)',
    fontWeight: 400,
  },
  nav: {
    display: 'flex',
    gap: '1.5rem',
    alignItems: 'center',
  },
  link: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    textDecoration: 'none',
    transition: 'color 0.2s',
  },
  activeLink: {
    color: 'var(--accent)',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: '50%',
    background: 'var(--accent)',
    boxShadow: '0 0 8px var(--accent-glow)',
    display: 'inline-block',
  },
};

export default function Header({ companyId }) {
  const location = useLocation();

  const isActive = (path) =>
    location.pathname === path ? { ...styles.link, ...styles.activeLink } : styles.link;

  return (
    <header style={styles.header}>
      <div style={styles.inner}>
        <Link to="/" style={styles.logo}>
          <span style={styles.prefix}>$</span> NAS_Platform
          <span style={styles.dot} />
        </Link>
        <nav style={styles.nav}>
          <Link to="/" style={isActive('/')}>home</Link>
          {companyId && (
            <>
              <Link to="/dashboard" style={isActive('/dashboard')}>dashboard</Link>
            </>
          )}
          {!companyId && (
            <Link to="/onboarding" style={isActive('/onboarding')}>start</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
