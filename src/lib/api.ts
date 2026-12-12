/**
 * Aryotik API client — works in both Server Components and the browser.
 *
 * Server components pass `revalidate` to enable ISR; client calls use the
 * public base URL. All responses throw `ApiError` with the backend's
 * machine-readable `code` on failure.
 */
export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  process.env.API_BASE_URL ??
  'http://localhost:8000/api/v1'
).replace(/\/$/, '');

export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export interface ApiFetchOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  token?: string | null;
  cache?: RequestCache;
  revalidate?: number;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const url = path.startsWith('http')
    ? path
    : `${API_BASE_URL}${path.startsWith('/') ? '' : '/'}${path}`;

  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(options.headers ?? {}),
  };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (options.token) headers.Authorization = `Bearer ${options.token}`;

  const init: RequestInit = {
    method: options.method ?? (options.body !== undefined ? 'POST' : 'GET'),
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
  };
  if (options.revalidate !== undefined) {
    (init as RequestInit & {next?: {revalidate: number}}).next = {
      revalidate: options.revalidate,
    };
  } else {
    init.cache = options.cache ?? 'no-store';
  }

  const response = await fetch(url, init);
  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    const payload = (data ?? {}) as Record<string, unknown>;
    const code = String(payload.code ?? `http_${response.status}`);
    const message = String(
      payload.message ?? payload.detail ?? response.statusText ?? 'Request failed',
    );
    throw new ApiError(response.status, code, message, data);
  }
  return data as T;
}

// ── token storage (browser only) ────────────────────────────────────────────

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
}

const TOKEN_KEY = 'aryotik-api-tokens';

export function readTokens(): AuthTokens | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(TOKEN_KEY);
    return raw ? (JSON.parse(raw) as AuthTokens) : null;
  } catch {
    return null;
  }
}

export function writeTokens(tokens: AuthTokens | null): void {
  if (typeof window === 'undefined') return;
  if (tokens) window.localStorage.setItem(TOKEN_KEY, JSON.stringify(tokens));
  else window.localStorage.removeItem(TOKEN_KEY);
}

export function accessToken(): string | null {
  return readTokens()?.access_token ?? null;
}

/** Fetch with the stored access token (browser helper). */
export function apiFetchAuthed<T>(
  path: string,
  options: Omit<ApiFetchOptions, 'token'> = {},
): Promise<T> {
  return apiFetch<T>(path, {...options, token: accessToken()});
}

// ── typed auth helpers ──────────────────────────────────────────────────────

export interface ApiUser {
  id: number;
  full_name: string;
  phone: string | null;
  email: string | null;
  role: 'customer' | 'organizer' | 'admin' | 'gate_staff';
  preferred_lang: string;
  city: string | null;
  avatar_url: string | null;
  points: number;
  is_active: boolean;
  created_at: string;
  organizer?: {
    organization_name: {fa: string; en: string};
    status: string;
    sheba_iban: string | null;
  } | null;
}

export interface AuthResult {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: ApiUser;
  is_new_user: boolean;
}

export const authApi = {
  requestOtp: (phone_number: string) =>
    apiFetch<{message: string; expires_in_seconds: number; otp_hint?: string}>(
      '/auth/otp/request',
      {body: {phone_number}},
    ),
  verifyOtp: (phone_number: string, otp_code: string, preferred_lang = 'fa') =>
    apiFetch<AuthResult>('/auth/otp/verify', {
      body: {phone_number, otp_code, preferred_lang},
    }),
  loginEmail: (email: string, password: string) =>
    apiFetch<AuthResult>('/auth/login/email', {body: {email, password}}),
  registerEmail: (payload: {
    full_name: string;
    email: string;
    password: string;
    preferred_lang?: string;
    phone_number?: string;
  }) => apiFetch<AuthResult>('/auth/register/email', {body: payload}),
  me: () => apiFetchAuthed<ApiUser>('/users/me'),
  updateMe: (payload: Partial<{full_name: string; email: string; preferred_lang: string; city: string; avatar_url: string}>) =>
    apiFetchAuthed<ApiUser>('/users/me', {method: 'PATCH', body: payload}),
};