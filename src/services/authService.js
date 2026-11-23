import axios from 'axios';
import { API_BASE } from './apiConfig';

const ACCESS_TOKEN_KEY = 'token';
const REFRESH_TOKEN_KEY = 'refreshToken';
const USER_KEY = 'user';
const DEVICE_ID_KEY = 'adminDeviceId';

let refreshPromise = null;
let restorePromise = null;

const authHeaders = {
  Accept: 'application/json',
  'Content-Type': 'application/json',
};

export function getAccessToken() {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken() {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function getAdminProfile() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  } catch {
    return null;
  }
}

export function isAdmin(user) {
  return Array.isArray(user?.roles) && user.roles.includes('ADMIN');
}

function getDeviceId() {
  let deviceId = localStorage.getItem(DEVICE_ID_KEY);
  if (!deviceId) {
    deviceId = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    localStorage.setItem(DEVICE_ID_KEY, deviceId);
  }
  return deviceId;
}

function storeSession(tokens, profile) {
  localStorage.setItem(ACCESS_TOKEN_KEY, tokens.token);
  localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
  if (profile) localStorage.setItem(USER_KEY, JSON.stringify(profile));
}

export function clearSession() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export async function login(username, password) {
  const { data } = await axios.post(`${API_BASE}/auth/login-admin`, {
    username,
    password,
    deviceId: getDeviceId(),
    deviceName: 'Admin Browser',
  }, { headers: authHeaders });

  if (!isAdmin(data) || !data.token || !data.refreshToken) {
    throw new Error('The server did not return a valid admin session.');
  }

  const profile = {
    id: data.id,
    username: data.username,
    roles: data.roles,
    displayName: data.displayName,
  };
  storeSession(data, profile);
  return profile;
}

export function refreshTokens() {
  if (refreshPromise) return refreshPromise;

  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    clearSession();
    return Promise.reject(new Error('No refresh token is available.'));
  }

  refreshPromise = axios.post(`${API_BASE}/auth/refresh`, { refreshToken }, {
    headers: authHeaders,
  }).then(({ data }) => {
    if (!data?.token || !data?.refreshToken) {
      throw new Error('The server did not return rotated tokens.');
    }
    storeSession(data, null);
    return data.token;
  }).catch((error) => {
    clearSession();
    throw error;
  }).finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
}

export function addAuthorizationHeader(config) {
  const token = getAccessToken();
  if (token) {
    config.headers = config.headers || {};
    if (typeof config.headers.set === 'function') {
      config.headers.set('Authorization', `Bearer ${token}`);
    } else {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
}

export async function handleUnauthorizedResponse() {
  return refreshTokens();
}

export function restoreSession() {
  if (restorePromise) return restorePromise;

  if (!getRefreshToken()) {
    clearSession();
    return Promise.resolve(null);
  }

  restorePromise = (async () => {
    try {
      const token = await refreshTokens();
      const { data } = await axios.get(`${API_BASE}/auth/me`, {
        headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
      });
      const profile = data?.user || data;
      if (!isAdmin(profile)) throw new Error('The authenticated user is not an admin.');
      localStorage.setItem(USER_KEY, JSON.stringify(profile));
      return profile;
    } catch {
      clearSession();
      return null;
    } finally {
      restorePromise = null;
    }
  })();

  return restorePromise;
}

async function revokeSession(endpoint) {
  const token = getAccessToken();
  try {
    if (token) {
      const request = (accessToken) => axios.post(`${API_BASE}/auth/${endpoint}`, null, {
        headers: { ...authHeaders, Authorization: `Bearer ${accessToken}` },
      });
      try {
        await request(token);
      } catch (error) {
        if (error.response?.status !== 401 || !getRefreshToken()) throw error;
        await request(await refreshTokens());
      }
    }
  } finally {
    clearSession();
  }
}

export function logout() {
  return revokeSession('logout');
}

export function logoutAll() {
  return revokeSession('logout-all');
}
