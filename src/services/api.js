import axios from 'axios';
import { API_BASE } from './apiConfig';
import {
  addAuthorizationHeader,
  clearSession,
  getRefreshToken,
  handleUnauthorizedResponse,
} from './authService';

export { API_BASE } from './apiConfig';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

const createIdempotencyKey = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
};

api.interceptors.request.use(
  (config) => {
    if (config.method?.toLowerCase() === 'post') {
      config.headers = config.headers || {};
      config.headers['Idempotency-Key'] = config.headers['Idempotency-Key'] || createIdempotencyKey();
    }

    return addAuthorizationHeader(config);
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    if (error.response?.status !== 401 || !config) {
      return Promise.reject(error);
    }

    if (config._authRetry) {
      clearSession();
      window.location.href = '/login';
      return Promise.reject(error);
    }

    config._authRetry = true;
    if (!getRefreshToken()) {
      clearSession();
      window.location.href = '/login';
      return Promise.reject(error);
    }

    try {
      await handleUnauthorizedResponse();
      return api.request(addAuthorizationHeader(config));
    } catch (refreshError) {
      clearSession();
      window.location.href = '/login';
      return Promise.reject(refreshError);
    }
  }
);

export default api;