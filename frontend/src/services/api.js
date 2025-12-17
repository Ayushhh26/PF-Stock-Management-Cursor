import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  register: (username, email, password) =>
    api.post('/auth/register', { username, email, password }),
  login: (email, password) => api.post('/auth/login', { email, password }),
  changePassword: (oldPassword, newPassword) =>
    api.post('/auth/change-password', { oldPassword, newPassword }),
  getMe: () => api.get('/auth/me'),
};

// Portfolio API
export const portfolioAPI = {
  getHoldings: () => api.get('/portfolio/holdings'),
  buyStock: (symbol, quantity, price) =>
    api.post('/portfolio/buy', { symbol, quantity, price }),
  sellStock: (symbol, quantity, price) =>
    api.post('/portfolio/sell', { symbol, quantity, price }),
  getTransactions: (limit) => api.get(`/portfolio/transactions?limit=${limit || 50}`),
};

// Stocks API
export const stocksAPI = {
  getCurrentPrice: (symbol) => api.get(`/stocks/price/${symbol}`),
  getHistoricalData: (symbol, period) =>
    api.get(`/stocks/history/${symbol}?period=${period || '1mo'}`),
};

// Strategies API
export const strategiesAPI = {
  runSMA: (symbol, shortPeriod, longPeriod, period) => {
    const params = new URLSearchParams();
    if (shortPeriod) params.append('shortPeriod', shortPeriod);
    if (longPeriod) params.append('longPeriod', longPeriod);
    if (period) params.append('period', period);
    return api.get(`/strategies/sma/${symbol}?${params.toString()}`);
  },
  runRSI: (symbol, rsiPeriod, oversold, overbought, dataPeriod) => {
    const params = new URLSearchParams();
    if (rsiPeriod) params.append('period', rsiPeriod);
    if (oversold) params.append('oversold', oversold);
    if (overbought) params.append('overbought', overbought);
    if (dataPeriod) params.append('dataPeriod', dataPeriod);
    return api.get(`/strategies/rsi/${symbol}?${params.toString()}`);
  },
  getSignals: (limit) => api.get(`/strategies/signals?limit=${limit || 20}`),
};

export default api;
