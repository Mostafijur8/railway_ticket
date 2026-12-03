const AUTH_PROXY = '/api/auth';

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
): Promise<AuthUser> {
  let response: Response;
  try {
    response = await fetch(`${AUTH_PROXY}/${action}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new AuthApiError('Could not reach the account service. Check that the API server is running.');
  }

  const result = await response.json() as { data?: { user?: AuthUser } } & ApiError;
  if (!response.ok || !result.data?.user) {
    throw new AuthApiError(
      result.error?.message ?? 'Could not complete your request.',
      result.error?.code,
      result.error?.issues ?? [],
    );
  }
  return result.data.user;
}

export function getFieldError(error: AuthApiError, field: string): string | undefined {
  return error.issues.find((issue) => issue.path === field)?.message;
}
