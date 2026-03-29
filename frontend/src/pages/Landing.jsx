import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header.jsx';
import TerminalHero from '../components/TerminalHero.jsx';
import { api } from '../hooks/useApi.js';

const styles = {
  page: {
    minHeight: '100vh',
    background: 'var(--bg)',
  },
  hero: {
    padding: '5rem 1.5rem 4rem',
    textAlign: 'center',
    maxWidth: 900,
    margin: '0 auto',
  },
  badge: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    color: 'var(--accent)',
    background: 'var(--accent-dim)',
    border: '1px solid var(--accent)',
    borderRadius: 20,
    padding: '4px 14px',
    display: 'inline-block',
    marginBottom: '1.5rem',
  },
  h1: {
    fontSize: 'clamp(2rem, 5vw, 3.2rem)',
    fontWeight: 700,
    lineHeight: 1.2,
    marginBottom: '1rem',
    color: 'var(--text)',
  },
  accent: {
    color: 'var(--accent)',
  },
  subtitle: {
    fontSize: '1.1rem',
    color: 'var(--text-muted)',
    maxWidth: 600,
    margin: '0 auto 3rem',
    lineHeight: 1.6,
  },
  terminalWrap: {
    marginBottom: '3rem',
  },
  cta: {
    display: 'inline-block',
    fontFamily: 'var(--font-mono)',
    fontSize: '1rem',
    fontWeight: 600,
    color: 'var(--bg)',
    background: 'var(--accent)',
    padding: '0.85rem 2.5rem',
    borderRadius: 6,
    textDecoration: 'none',
    transition: 'all 0.2s',
    boxShadow: '0 0 20px var(--accent-dim)',
  },
  section: {
    maxWidth: 1200,
    margin: '0 auto',
    padding: '0 1.5rem 5rem',
  },
  sectionTitle: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.85rem',
    color: 'var(--accent)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    marginBottom: '0.5rem',
  },
  sectionH2: {
    fontSize: '1.8rem',
    fontWeight: 700,
    marginBottom: '2rem',
    color: 'var(--text)',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '1.25rem',
  },
  catalogCard: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 6,
    padding: '1.5rem',
    transition: 'border-color 0.2s',
  },
  cardIcon: {
    fontSize: '1.5rem',
    marginBottom: '0.75rem',
  },
  cardName: {
    fontFamily: 'var(--font-mono)',
    fontWeight: 600,
    fontSize: '1.1rem',
    marginBottom: '0.5rem',
  },
  cardDesc: {
    fontSize: '0.9rem',
    color: 'var(--text-muted)',
    lineHeight: 1.5,
    marginBottom: '1rem',
  },
  cardPrice: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.9rem',
    color: 'var(--accent)',
    fontWeight: 600,
  },
  howSection: {
    maxWidth: 1200,
    margin: '0 auto',
    padding: '0 1.5rem 5rem',
  },
  steps: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
    gap: '2rem',
  },
  step: {
    textAlign: 'center',
  },
  stepNum: {
    fontFamily: 'var(--font-mono)',
    fontSize: '2rem',
    fontWeight: 700,
    color: 'var(--accent)',
    marginBottom: '0.5rem',
  },
  stepTitle: {
    fontFamily: 'var(--font-mono)',
    fontWeight: 600,
    marginBottom: '0.5rem',
  },
  stepDesc: {
    fontSize: '0.9rem',
    color: 'var(--text-muted)',
    lineHeight: 1.5,
  },
  footer: {
    borderTop: '1px solid var(--border)',
    padding: '2rem 1.5rem',
    textAlign: 'center',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.8rem',
    color: 'var(--text-dim)',
  },
};

const ICONS = { target: '🎯', share: '📡', chart: '📊', cog: '⚙️' };

export default function Landing() {
  const [catalog, setCatalog] = useState([]);
  const companyId = localStorage.getItem('nas_company_id');

  useEffect(() => {
    api.getCatalog().then(setCatalog).catch(() => {});
  }, []);

  return (
    <div style={styles.page}>
      <Header companyId={companyId} />

      <section style={styles.hero}>
        <div style={styles.badge}>Process Automation Marketplace</div>
        <h1 style={styles.h1}>
          Zautomatyzuj procesy<br />
          <span style={styles.accent}>Twojej firmy</span>
        </h1>
        <p style={styles.subtitle}>
          Wybierz konkretny proces do zautomatyzowania. Jak aplikacja w App Store
          — tylko dla polskich MŚP. GDPR-friendly, po polsku, modułowo.
        </p>
        <div style={styles.terminalWrap}>
          <TerminalHero />
        </div>
        <Link
          to={companyId ? '/dashboard' : '/onboarding'}
          style={styles.cta}
          onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.9'; }}
          onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}
        >
          {companyId ? '$ open dashboard' : '$ nas init'}
        </Link>
      </section>

      <section style={styles.section}>
        <div style={styles.sectionTitle}>// Katalog procesów</div>
        <h2 style={styles.sectionH2}>Gotowe automatyzacje</h2>
        <div style={styles.grid}>
          {catalog.map((item) => (
            <div
              key={item.id}
              style={styles.catalogCard}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--accent)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; }}
            >
              <div style={styles.cardIcon}>{ICONS[item.icon] || '⚙️'}</div>
              <div style={styles.cardName}>{item.name}</div>
              <div style={styles.cardDesc}>{item.description}</div>
              <div style={styles.cardPrice}>
                od {item.price_monthly} PLN / miesiąc
              </div>
            </div>
          ))}
        </div>
      </section>

      <section style={styles.howSection}>
        <div style={styles.sectionTitle}>// Jak to działa</div>
        <h2 style={styles.sectionH2}>3 kroki do automatyzacji</h2>
        <div style={styles.steps}>
          <div style={styles.step}>
            <div style={styles.stepNum}>01</div>
            <div style={styles.stepTitle}>Opisz firmę</div>
            <div style={styles.stepDesc}>
              Podaj nazwę, email i krótki opis czym się zajmujesz.
            </div>
          </div>
          <div style={styles.step}>
            <div style={styles.stepNum}>02</div>
            <div style={styles.stepTitle}>Wybierz procesy</div>
            <div style={styles.stepDesc}>
              Zaznacz które procesy chcesz zautomatyzować z naszego katalogu.
            </div>
          </div>
          <div style={styles.step}>
            <div style={styles.stepNum}>03</div>
            <div style={styles.stepTitle}>Obserwuj wyniki</div>
            <div style={styles.stepDesc}>
              Śledź w real-time jak AI pracuje nad Twoimi zadaniami.
            </div>
          </div>
        </div>
      </section>

      <footer style={styles.footer}>
        NotAngrySoftware Platform &copy; {new Date().getFullYear()} — GDPR-friendly, dane w EU
      </footer>
    </div>
  );
}
