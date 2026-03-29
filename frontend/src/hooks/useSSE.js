import { useEffect, useRef, useState, useCallback } from 'react';

const API_URL = import.meta.env.VITE_API_URL || '';

export function useSSE(companyId) {
  const [logs, setLogs] = useState([]);
  const [connected, setConnected] = useState(false);
  const sourceRef = useRef(null);

  const clearLogs = useCallback(() => setLogs([]), []);

  useEffect(() => {
    if (!companyId) return;

    const url = `${API_URL}/api/stream/${companyId}`;
    const source = new EventSource(url);
    sourceRef.current = source;

    source.addEventListener('connected', () => {
      setConnected(true);
    });

    source.addEventListener('log', (e) => {
      try {
        const data = JSON.parse(e.data);
        setLogs((prev) => [...prev.slice(-200), data]); // Keep last 200
      } catch { /* ignore parse errors */ }
    });

    source.addEventListener('process_update', (e) => {
      try {
        const data = JSON.parse(e.data);
        setLogs((prev) => [
          ...prev,
          {
            message: `Proces ${data.process_id}: status zmieniony na ${data.status}`,
            level: 'info',
            created_at: new Date().toISOString(),
          },
        ]);
      } catch { /* ignore */ }
    });

    source.onerror = () => {
      setConnected(false);
    };

    return () => {
      source.close();
      sourceRef.current = null;
    };
  }, [companyId]);

  return { logs, connected, clearLogs };
}
