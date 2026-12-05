const LEGACY_API_PROXY = '/api/railway';
import { authClient } from '@/lib/auth-client';

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'PASSENGER' | 'ADMIN' | 'SUPER_ADMIN';
};

type ApiError = {
  error?: { code?: string; message?: string; issues?: Array<{ path: string; message: string }> };
};

export class AuthApiError extends Error {
  constructor(message: string, readonly code?: string, readonly issues: Array<{ path: string; message: string }> = []) {
    super(message);
    this.name = 'AuthApiError';
  }
}

export async function submitAuth(
  action: 'login' | 'register',
  payload: Record<string, string>,
  options: { rememberMe?: boolean } = {},
): Promise<AuthUser> {
  try {
    if (action === 'register') {
      const { data, error } = await authClient.signUp.email({
        name: payload.fullName,
        email: payload.email,
        password: payload.password,
        phone: payload.phone,
        callbackURL: '/profile',
      });
      if (error || !data?.user) throw toAuthApiError(error, 'Could not create your account.');
      return normalizeUser(data.user);
    }

    const { data, error } = await authClient.signIn.email({
      email: payload.email,
      password: payload.password,
      rememberMe: options.rememberMe ?? true,
      callbackURL: '/profile',
    });
    if (!error && data?.user) return normalizeUser(data.user);

    // Existing accounts still use the previous scrypt/JWT credential store.
    const legacyResponse = await fetch(`${LEGACY_API_PROXY}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const legacyResult = await legacyResponse.json() as { data?: { user?: AuthUser } } & ApiError;
    if (legacyResponse.ok && legacyResult.data?.user) return legacyResult.data.user;
    throw toAuthApiError(error ?? legacyResult.error, 'Email or password is incorrect.');
  } catch (error) {
    if (error instanceof AuthApiError) throw error;
    throw new AuthApiError('Could not reach the account service. Check that the API server is running.');
  }
}

function normalizeUser(user: { id: string; name: string; email: string; phone?: string | null; role?: string | null }): AuthUser {
  const role = user.role;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone ?? '',
    role: role === 'ADMIN' || role === 'SUPER_ADMIN' ? role : 'PASSENGER',
  };
}

function toAuthApiError(error: unknown, fallback: string): AuthApiError {
  if (!error || typeof error !== 'object') return new AuthApiError(fallback);
  const detail = error as { message?: string; code?: string; status?: number; issues?: Array<{ path: string | string[]; message: string }> };
  const issues = detail.issues?.map((issue) => ({
    path: Array.isArray(issue.path) ? issue.path.join('.') : issue.path,
    message: issue.message,
  })) ?? [];
  const code = detail.code === 'INVALID_EMAIL_OR_PASSWORD' ? 'INVALID_CREDENTIALS' : detail.code;
  return new AuthApiError(detail.message || fallback, code || String(detail.status ?? ''), issues);
}

export function getFieldError(error: AuthApiError, field: string): string | undefined {
  return error.issues.find((issue) => issue.path === field)?.message;
}
