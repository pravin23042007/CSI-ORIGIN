import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// JWT interceptor
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sentinel_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth expiry interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('sentinel_token');
      localStorage.removeItem('sentinel_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// ── Auth ──────────────────────────────────────────────────────────────────
export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  me: () => api.get('/auth/me'),
};

// ── Dashboard ────────────────────────────────────────────────────────────
export const dashboardAPI = {
  summary: () => api.get('/dashboard/summary'),
};

// ── Agents ───────────────────────────────────────────────────────────────
export const agentsAPI = {
  list: () => api.get('/agents'),
  get: (id: string) => api.get(`/agents/${id}`),
};

// ── Transactions ─────────────────────────────────────────────────────────
export const transactionsAPI = {
  list: (params?: Record<string, unknown>) => api.get('/transactions', { params }),
  get: (id: string) => api.get(`/transactions/${id}`),
  create: (data: Record<string, unknown>) => api.post('/transactions', data),
  evaluate: (id: string) => api.post(`/transactions/${id}/evaluate`),
  rehearse: (id: string) => api.post(`/transactions/${id}/rehearse`),
  approve: (id: string, useSaferRoute = false) =>
    api.post(`/transactions/${id}/approve?use_safer_route=${useSaferRoute}`),
  execute: (id: string) => api.post(`/transactions/${id}/execute`),
  reject: (id: string, reason = '') =>
    api.post(`/transactions/${id}/reject?reason=${encodeURIComponent(reason)}`),
};

// ── Counterparties ───────────────────────────────────────────────────────
export const counterpartiesAPI = {
  list: () => api.get('/counterparties'),
  get: (id: string) => api.get(`/counterparties/${id}`),
  verify: (data: { counterparty_id: string; verification_status: string; notes?: string }) =>
    api.post('/counterparties/verify', data),
};

// ── Policies ─────────────────────────────────────────────────────────────
export const policiesAPI = {
  list: () => api.get('/policies'),
  update: (id: string, data: Record<string, unknown>) => api.put(`/policies/${id}`, data),
};

// ── Audit ────────────────────────────────────────────────────────────────
export const auditAPI = {
  list: (params?: Record<string, unknown>) => api.get('/audit', { params }),
};

// ── Security Events ──────────────────────────────────────────────────────
export const securityAPI = {
  events: (params?: Record<string, unknown>) => api.get('/security/events', { params }),
  acknowledge: (id: string) => api.post(`/security/events/${id}/acknowledge`),
};

// ── Simulation ───────────────────────────────────────────────────────────
export const simulationAPI = {
  scenarios: () => api.get('/simulation/scenarios'),
  run: (scenario: string) => api.post('/simulation/run', { scenario }),
};
