// SSE client manager — tracks active connections per company
const clients = new Map(); // companyId -> Set<res>

export function addClient(companyId, res) {
  if (!clients.has(companyId)) {
    clients.set(companyId, new Set());
  }
  clients.get(companyId).add(res);
  res.on('close', () => removeClient(companyId, res));
}

export function removeClient(companyId, res) {
  const set = clients.get(companyId);
  if (set) {
    set.delete(res);
    if (set.size === 0) clients.delete(companyId);
  }
}

export function sendToCompany(companyId, event, data) {
  const set = clients.get(companyId);
  if (!set || set.size === 0) return;

  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of set) {
    res.write(payload);
  }
}

export function broadcastAll(event, data) {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const [, set] of clients) {
    for (const res of set) {
      res.write(payload);
    }
  }
}
