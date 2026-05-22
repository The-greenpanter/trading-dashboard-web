import axios, { AxiosError, type AxiosInstance } from 'axios';

// In dev (vite), `/api` is proxied to http://localhost:8091 by vite.config.ts.
// In prod the .jar serves both `/` (Vue build) and `/api/*` from the same
// origin, so a relative baseURL works in both modes.
export const api: AxiosInstance = axios.create({
  baseURL: '/',
  timeout: 15_000,
  headers: { Accept: 'application/json' },
});

export interface ApiError {
  status: number;
  message: string;
  cause?: unknown;
}

export function toApiError(err: unknown): ApiError {
  if (axios.isAxiosError(err)) {
    const ae = err as AxiosError<{ message?: string; error?: string }>;
    const status = ae.response?.status ?? 0;
    const data = ae.response?.data;
    const message =
      (typeof data === 'object' && data && (data.message || data.error)) ||
      ae.message ||
      'Network error';
    return { status, message: String(message), cause: ae };
  }
  return { status: 0, message: (err as Error)?.message ?? 'Unknown error', cause: err };
}

/** Best-effort GET — returns the data or `null` so callers can fall back. */
export async function safeGet<T>(url: string, params?: Record<string, unknown>): Promise<T | null> {
  try {
    const r = await api.get<T>(url, { params });
    return r.data;
  } catch (e) {
    // Surface via console for the dashboard's "data source = fallback" badge,
    // but never throw — every view degrades gracefully to hard-coded data.
    // eslint-disable-next-line no-console
    console.warn(`[api] GET ${url} failed:`, toApiError(e).message);
    return null;
  }
}
