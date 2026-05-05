import axios, { type AxiosInstance } from 'axios';

const TOKEN_KEY = 'healthiq.token';

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}
export function setToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
}

export const api: AxiosInstance = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

// inject the JWT on every request
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers = config.headers ?? {};
    (config.headers as Record<string, string>).Authorization = `Bearer ${token}`;
  }
  return config;
});

// auto-logout on 401
api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err?.response?.status === 401) {
      setToken(null);
      // soft redirect to login (only if not already there)
      if (!location.pathname.startsWith('/login') && !location.pathname.startsWith('/register')) {
        location.assign('/login');
      }
    }
    return Promise.reject(err);
  }
);

// helper to surface server error message
export function apiErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data;
    if (data && typeof data === 'object' && 'error' in data && typeof data.error === 'string') {
      return data.error;
    }
    if (typeof data === 'string' && data.trim()) return data;
    return err.message || 'Request failed';
  }
  return err instanceof Error ? err.message : 'Unknown error';
}
