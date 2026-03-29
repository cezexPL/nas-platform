import { useState, useEffect, useRef } from 'react';

const COMMANDS = [
  { prompt: '$ nas init --company "TwojaNazwa"', delay: 60 },
  { prompt: '> Inicjalizacja platformy...', delay: 40, isOutput: true },
  { prompt: '> Ładowanie procesów automatyzacji...', delay: 40, isOutput: true },
  { prompt: '$ nas process add --type lead_hunter', delay: 50 },
  { prompt: '> ✓ LeadHunter aktywowany — wyszukiwanie leadów B2B', delay: 30, isOutput: true },
  { prompt: '$ nas process add --type social_pilot', delay: 50 },
  { prompt: '> ✓ SocialPilot aktywowany — content AI ready', delay: 30, isOutput: true },
  { prompt: '$ nas status', delay: 60 },
  { prompt: '> Aktywne procesy: 2 | Taski: 0 pending | Status: LIVE', delay: 30, isOutput: true },
  { prompt: '> System gotowy. Automatyzacja w toku.', delay: 40, isOutput: true },
];

const styles = {
  wrapper: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 8,
    overflow: 'hidden',
    maxWidth: 700,
    margin: '0 auto',
    boxShadow: '0 0 40px rgba(0, 255, 136, 0.05)',
  },
  titleBar: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    padding: '10px 14px',
    background: 'var(--bg)',
    borderBottom: '1px solid var(--border)',
  },
  dot: (color) => ({
    width: 10,
    height: 10,
    borderRadius: '50%',
    background: color,
  }),
  titleText: {
    marginLeft: 8,
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    color: 'var(--text-dim)',
  },
  body: {
    padding: '1.25rem',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.85rem',
    lineHeight: 1.8,
    minHeight: 280,
  },
  line: {
    opacity: 0,
    animation: 'fadeIn 0.3s ease forwards',
  },
  command: {
    color: 'var(--accent)',
  },
  output: {
    color: 'var(--text-muted)',
  },
  cursor: {
    display: 'inline-block',
    width: 8,
    height: 16,
    background: 'var(--accent)',
    marginLeft: 2,
    verticalAlign: 'text-bottom',
    animation: 'blink 1s step-end infinite',
  },
};

export default function TerminalHero() {
  const [lines, setLines] = useState([]);
  const [currentText, setCurrentText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const lineIdx = useRef(0);
  const charIdx = useRef(0);

  useEffect(() => {
    function typeNext() {
      if (lineIdx.current >= COMMANDS.length) {
        // Restart after pause
        setTimeout(() => {
          setLines([]);
          setCurrentText('');
          lineIdx.current = 0;
          charIdx.current = 0;
          typeNext();
        }, 3000);
        return;
      }

      const cmd = COMMANDS[lineIdx.current];
      setIsTyping(true);

      if (charIdx.current < cmd.prompt.length) {
        setCurrentText(cmd.prompt.substring(0, charIdx.current + 1));
        charIdx.current++;
        setTimeout(typeNext, cmd.delay + Math.random() * 30);
      } else {
        // Line complete
        setLines((prev) => [...prev, { text: cmd.prompt, isOutput: cmd.isOutput }]);
        setCurrentText('');
        setIsTyping(false);
        charIdx.current = 0;
        lineIdx.current++;
        setTimeout(typeNext, cmd.isOutput ? 200 : 600);
      }
    }

    const timer = setTimeout(typeNext, 800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div style={styles.wrapper}>
      <div style={styles.titleBar}>
        <span style={styles.dot('#ff5f57')} />
        <span style={styles.dot('#febc2e')} />
        <span style={styles.dot('#28c840')} />
        <span style={styles.titleText}>nas-platform — bash</span>
      </div>
      <div style={styles.body}>
        {lines.map((line, i) => (
          <div key={i} style={{ ...styles.line, animationDelay: '0s' }}>
            <span style={line.isOutput ? styles.output : styles.command}>
              {line.text}
            </span>
          </div>
        ))}
        {currentText && (
          <div>
            <span style={COMMANDS[lineIdx.current]?.isOutput ? styles.output : styles.command}>
              {currentText}
            </span>
            <span style={styles.cursor} />
          </div>
        )}
        {!currentText && !isTyping && lineIdx.current < COMMANDS.length && (
          <div>
            <span style={styles.command}>$</span>
            <span style={styles.cursor} />
          </div>
        )}
      </div>
    </div>
  );
}
