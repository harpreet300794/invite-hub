import axios from 'axios';

const rawApiUrl = import.meta.env.VITE_API_URL;
const API_BASE_URL =
  typeof rawApiUrl === 'string' && rawApiUrl.trim().length > 0 ? rawApiUrl.trim() : '';

// Keep access token in memory only (never in localStorage). Refresh token lives in an HttpOnly cookie.
let inMemoryAccessToken: string | null = null;
let inFlightRefresh: Promise<{ accessToken: string; user?: unknown }> | null = null;

export function getAccessToken(): string | null {
  return inMemoryAccessToken;
}

export function setAccessToken(token: string | null): void {
  inMemoryAccessToken = token;
}

export function clearLegacyStoredTokens(): void {
  try {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  } catch {
    // Ignore storage errors
  }
}

export async function refreshAuthSession(): Promise<{ accessToken: string; user?: unknown }> {
  if (!inFlightRefresh) {
    inFlightRefresh = axios
      .post(
        `${API_BASE_URL}/api/auth/refresh`,
        {},
        {
          withCredentials: true,
          headers: { 'X-Auth-Transport': 'cookie' },
        }
      )
      .then((res) => {
        const nextToken = res.data?.accessToken;
        if (typeof nextToken !== 'string' || !nextToken) {
          throw new Error('Missing access token in refresh response');
        }
        inMemoryAccessToken = nextToken;
        clearLegacyStoredTokens();
        return { accessToken: nextToken, user: res.data?.user };
      })
      .finally(() => {
        inFlightRefresh = null;
      });
  }
  return inFlightRefresh;
}

function isProtectedPath(pathname: string): boolean {
  return (
    (pathname.startsWith('/admin') && pathname !== '/admin/login') ||
    ((pathname.startsWith('/partner') || pathname.startsWith('/influencer')) &&
      pathname !== '/partner/login') ||
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/invitations')
  );
}

// Create axios instance
export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'X-Auth-Transport': 'cookie',
  },
});

// Request interceptor - attach in-memory access token
api.interceptors.request.use(
  (config) => {
    if (inMemoryAccessToken) {
      config.headers.Authorization = `Bearer ${inMemoryAccessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle token refresh via HttpOnly cookie with single-flight mutex
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const requestUrl = String(originalRequest?.url || '');
    const isAuthCredentialRequest =
      requestUrl.includes('/api/auth/login') ||
      requestUrl.includes('/api/auth/signup') ||
      requestUrl.includes('/api/auth/verify-signup-otp') ||
      requestUrl.includes('/api/auth/resend-signup-otp') ||
      requestUrl.includes('/api/auth/google') ||
      requestUrl.includes('/api/auth/logout') ||
      requestUrl.includes('/api/auth/refresh') ||
      requestUrl.includes('/api/auth/forgot-password') ||
      requestUrl.includes('/api/auth/reset-password');

    if (error.response?.status === 401 && originalRequest && !originalRequest._retry && !isAuthCredentialRequest) {
      originalRequest._retry = true;

      try {
        const refreshed = await refreshAuthSession();
        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization = `Bearer ${refreshed.accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        inMemoryAccessToken = null;
        clearLegacyStoredTokens();
        try {
          localStorage.removeItem('user');
          localStorage.removeItem('ih_session');
        } catch {
          // Ignore storage errors
        }
        const pathname = window.location.pathname;
        if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
          window.location.href = '/admin/login';
        } else if (
          (pathname.startsWith('/partner') || pathname.startsWith('/influencer')) &&
          pathname !== '/partner/login'
        ) {
          window.location.href = '/partner/login';
        } else if (isProtectedPath(pathname)) {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
