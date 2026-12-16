const API_BASE = import.meta.env.VITE_API_URL || '';

async function request(path, { token, method = 'GET', body } = {}) {
  const headers = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || 'Something went wrong. Please try again.');
    error.status = response.status;
    throw error;
  }

  return data;
}

export const api = {
  register: (payload) => request('/api/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: payload }),
  me: (token) => request('/api/auth/me', { token }),
  listReadings: (token, { page = 1, limit = 10, date } = {}) => {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (date) params.set('date', date);
    return request(`/api/readings?${params.toString()}`, { token });
  },
  createReading: (token, payload) =>
    request('/api/readings', { token, method: 'POST', body: payload }),
  updateReading: (token, id, payload) =>
    request(`/api/readings/${id}`, { token, method: 'PUT', body: payload }),
  deleteReading: (token, id) => request(`/api/readings/${id}`, { token, method: 'DELETE' }),
  dailyReport: (token, date) => request(`/api/reports/daily?date=${date}`, { token }),
  monthToDateReport: (token, date) => request(`/api/reports/month-to-date?date=${date}`, { token }),
  monthlyReport: (token, date) => request(`/api/reports/monthly?date=${date}`, { token }),
  monthSeries: (token, date) => request(`/api/reports/month-series?date=${date}`, { token }),
};
