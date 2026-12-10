/**
 * Central HTTP client for the DebugMind Python backend.
 */

const rawBase = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '');

export const API_BASE_URL = rawBase;
export const IS_MOCK_MODE = rawBase.length === 0;

const TOKEN_KEY = 'debugmind.auth.token';

export function getAuthToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token: string): void {
  sessionStorage.setItem(TOKEN_KEY, token);
}

export function clearAuthToken(): void {
  sessionStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  status?: number;
  detail?: unknown;

  constructor(message: string, status?: number, detail?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
  }
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  timeoutMs?: number;
  authenticated?: boolean;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  if (IS_MOCK_MODE) {
    throw new ApiError('No backend configured — the app is running in mock mode.');
  }

  const {
    method = 'GET',
    body,
    timeoutMs = 30000,
    authenticated = true,
  } = options;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const token = authenticated ? getAuthToken() : null;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });

    if (!res.ok) {
      let detail: unknown;

      try {
        detail = await res.json();
      } catch {
        detail = undefined;
      }

      throw new ApiError(
        `Request failed (${res.status} ${res.statusText})`,
        res.status,
        detail,
      );
    }

    return (await res.json()) as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;

    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError(`Request to ${path} timed out after ${timeoutMs / 1000}s.`);
    }

    throw new ApiError(
      `Cannot reach backend at ${API_BASE_URL}${err instanceof Error ? `: ${err.message}` : ''}`,
    );
  } finally {
    clearTimeout(timer);
  }
}

export function mockDelay(minMs = 350, maxMs = 900): Promise<void> {
  const ms = minMs + Math.random() * Math.max(0, maxMs - minMs);
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function newId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}
