const configuredApiOrigin = process.env.REACT_APP_API_BASE?.trim().replace(/\/+$/, '');
const API_ORIGIN = configuredApiOrigin
  ? (/^https?:\/\//i.test(configuredApiOrigin) ? configuredApiOrigin : `https://${configuredApiOrigin}`)
  : '';

export const API_BASE = `${API_ORIGIN}/api`;
