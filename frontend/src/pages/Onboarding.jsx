import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header.jsx';
import CatalogCard from '../components/CatalogCard.jsx';
import { api } from '../hooks/useApi.js';

const styles = {
  page: {
    minHeight: '100vh',
    background: 'var(--bg)',
  },
  content: {
    maxWidth: 800,
    margin: '0 auto',
    padding: '3rem 1.5rem',
  },
  title: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.85rem',
    color: 'var(--accent)',
    marginBottom: '0.5rem',
  },
  h1: {
    fontSize: '1.8rem',
    fontWeight: 700,
    marginBottom: '2rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  fieldGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  label: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.8rem',
    color: 'var(--text-dim)',
  },
  input: {
    fontFamily: 'var(--font-mono)',
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    color: 'var(--text)',
    padding: '0.85rem 1rem',
    borderRadius: 4,
    fontSize: '0.9rem',
    outline: 'none',
    transition: 'border-color 0.2s',
  },
  textarea: {
    fontFamily: 'var(--font-mono)',
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    color: 'var(--text)',
    padding: '0.85rem 1rem',
    borderRadius: 4,
    fontSize: '0.9rem',
    outline: 'none',
    resize: 'vertical',
    minHeight: 80,
    transition: 'border-color 0.2s',
  },
  sectionLabel: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.85rem',
    color: 'var(--accent)',
    marginTop: '1rem',
    marginBottom: '0.5rem',
  },
  catalogGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '1rem',
  },
  button: {
    fontFamily: 'var(--font-mono)',
    fontSize: '1rem',
    fontWeight: 600,
    color: 'var(--bg)',
    background: 'var(--accent)',
    padding: '0.85rem 2rem',
    borderRadius: 6,
    border: 'none',
    cursor: 'pointer',
    transition: 'opacity 0.2s',
    marginTop: '1rem',
  },
  buttonDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },
  error: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.85rem',
    color: 'var(--error)',
    padding: '0.75rem 1rem',
    background: 'rgba(255, 68, 68, 0.1)',
    borderRadius: 4,
    border: '1px solid rgba(255, 68, 68, 0.3)',
  },
  hint: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    color: 'var(--text-dim)',
  },
};

export default function Onboarding() {
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [description, setDescription] = useState('');
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getCatalog().then(setCatalog).catch(() => {});
  }, []);

  const toggle = (type) => {
    setSelected((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || selected.length === 0) return;

    setLoading(true);
    setError('');

    try {
      const result = await api.onboard({
        name,
        email,
        description,
        selectedProcesses: selected,
      });

      // Store company ID for session
      localStorage.setItem('nas_company_id', result.company.id);
      localStorage.setItem('nas_company_name', result.company.name);

      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Wystąpił błąd. Spróbuj ponownie.');
    } finally {
      setLoading(false);
    }
  };

  const canSubmit = name && email && selected.length > 0 && !loading;

  return (
    <div style={styles.page}>
      <Header />
      <div style={styles.content}>
        <div style={styles.title}>{'// Onboarding'}</div>
        <h1 style={styles.h1}>Skonfiguruj swoją platformę</h1>

        <form style={styles.form} onSubmit={handleSubmit}>
          <div style={styles.fieldGroup}>
            <label style={styles.label}>nazwa_firmy *</label>
            <input
              style={styles.input}
              type="text"
              placeholder="Np. TechPol Sp. z o.o."
              value={name}
              onChange={(e) => setName(e.target.value)}
              onFocus={(e) => { e.target.style.borderColor = 'var(--accent)'; }}
              onBlur={(e) => { e.target.style.borderColor = 'var(--border)'; }}
              required
            />
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>email *</label>
            <input
              style={styles.input}
              type="email"
              placeholder="kontakt@firma.pl"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onFocus={(e) => { e.target.style.borderColor = 'var(--accent)'; }}
              onBlur={(e) => { e.target.style.borderColor = 'var(--border)'; }}
              required
            />
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>opis_firmy</label>
            <textarea
              style={styles.textarea}
              placeholder="Czym zajmuje się Twoja firma? (opcjonalne)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onFocus={(e) => { e.target.style.borderColor = 'var(--accent)'; }}
              onBlur={(e) => { e.target.style.borderColor = 'var(--border)'; }}
            />
            <span style={styles.hint}>Pomoże nam lepiej dopasować automatyzacje</span>
          </div>

          <div style={styles.sectionLabel}>{'// Wybierz procesy do aktywacji *'}</div>
          <div style={styles.catalogGrid}>
            {catalog.map((item) => (
              <CatalogCard
                key={item.id}
                item={item}
                selected={selected.includes(item.type)}
                onToggle={toggle}
              />
            ))}
          </div>

          {error && <div style={styles.error}>{error}</div>}

          <button
            type="submit"
            style={{
              ...styles.button,
              ...(!canSubmit ? styles.buttonDisabled : {}),
            }}
            disabled={!canSubmit}
          >
            {loading ? '> Inicjalizacja...' : `$ nas init --processes ${selected.length}`}
          </button>
        </form>
      </div>
    </div>
  );
}
