import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '';

const client = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

function authHeaders(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function toError(error) {
  if (error.response) {
    const message = error.response.data?.error || 'Something went wrong. Please try again.';
    const err = new Error(message);
    err.status = error.response.status;
    return err;
  }

  if (error.request) {
    return new Error('Unable to reach the server. Check your network connection.');
  }

  return new Error(error.message || 'Something went wrong. Please try again.');
}

async function request(config) {
  try {
    const response = await client.request(config);
    return response.status === 204 ? null : response.data;
  } catch (error) {
    throw toError(error);
  }
}

export const api = {
  register: (payload) =>
    request({ method: 'POST', url: '/api/auth/register', data: payload }),
  login: (payload) =>
    request({ method: 'POST', url: '/api/auth/login', data: payload }),
  me: (token) =>
    request({ method: 'GET', url: '/api/auth/me', headers: authHeaders(token) }),
  listReadings: (token, { page = 1, limit = 10, date } = {}) => {
    const params = { page, limit };
    if (date) params.date = date;
    return request({
      method: 'GET',
      url: '/api/readings',
      params,
      headers: authHeaders(token),
    });
  },
  getReading: (token, id) =>
    request({
      method: 'GET',
      url: `/api/readings/${id}`,
      headers: authHeaders(token),
    }),
  createReading: (token, payload) =>
    request({
      method: 'POST',
      url: '/api/readings',
      data: payload,
      headers: authHeaders(token),
    }),
  updateReading: (token, id, payload) =>
    request({
      method: 'PUT',
      url: `/api/readings/${id}`,
      data: payload,
      headers: authHeaders(token),
    }),
  deleteReading: (token, id) =>
    request({
      method: 'DELETE',
      url: `/api/readings/${id}`,
      headers: authHeaders(token),
    }),
  dailyReport: (token, date) =>
    request({
      method: 'GET',
      url: '/api/reports/daily',
      params: { date },
      headers: authHeaders(token),
    }),
  monthToDateReport: (token, date) =>
    request({
      method: 'GET',
      url: '/api/reports/month-to-date',
      params: { date },
      headers: authHeaders(token),
    }),
  monthlyReport: (token, date) =>
    request({
      method: 'GET',
      url: '/api/reports/monthly',
      params: { date },
      headers: authHeaders(token),
    }),
  monthSeries: (token, date) =>
    request({
      method: 'GET',
      url: '/api/reports/month-series',
      params: { date },
      headers: authHeaders(token),
    }),
};
