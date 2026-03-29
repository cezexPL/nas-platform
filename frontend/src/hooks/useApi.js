const API_URL = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(error.error || 'Request failed');
  }

  return res.json();
}

export const api = {
  // Catalog
  getCatalog: () => request('/api/catalog'),
  getCatalogItem: (type) => request(`/api/catalog/${type}`),

  // Onboarding
  onboard: (data) => request('/api/onboard', { method: 'POST', body: JSON.stringify(data) }),

  // Companies
  getCompany: (id) => request(`/api/companies/${id}`),

  // Processes
  getCompanyProcesses: (companyId) => request(`/api/processes/company/${companyId}`),
  getProcess: (id) => request(`/api/processes/${id}`),
  createProcess: (data) => request('/api/processes', { method: 'POST', body: JSON.stringify(data) }),
  updateProcessStatus: (id, status) =>
    request(`/api/processes/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),

  // Logs
  getProcessLogs: (processId) => request(`/api/logs/process/${processId}`),
  getCompanyLogs: (companyId) => request(`/api/logs/company/${companyId}`),

  // Tasks
  getProcessTasks: (processId) => request(`/api/tasks/process/${processId}`),

  // Auth
  requestMagicLink: (email) =>
    request('/api/auth/magic-link', { method: 'POST', body: JSON.stringify({ email }) }),
  verifyToken: (token) =>
    request('/api/auth/verify', { method: 'POST', body: JSON.stringify({ token }) }),

  // Health
  health: () => request('/api/health'),
};
