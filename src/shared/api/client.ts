export class ApiHttpError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = 'ApiHttpError';
    this.status = status;
    this.code = code;
  }
}

interface RequestOptions extends RequestInit {
  version?: number;
}

export async function apiRequest<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { version, headers, ...rest } = options;

  const authHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-user-id': localStorage.getItem('x-user-id') || 'user-1',
    'x-user-role': localStorage.getItem('x-user-role') || 'user',
  };

  const twoFaToken = localStorage.getItem('x-2fa-token');
  if (twoFaToken) authHeaders['x-2fa-token'] = twoFaToken;
  if (version !== undefined) authHeaders['If-Match'] = String(version);

  const response = await fetch(`/api${endpoint}`, {
    ...rest,
    headers: { ...authHeaders, ...headers },
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new ApiHttpError(
      response.status,
      errorBody.message || `HTTP Error ${response.status}`,
      errorBody.code,
    );
  }

  return response.json();
}

export async function graphqlRequest<T>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<T> {
  const authHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-user-id': localStorage.getItem('x-user-id') || 'user-1',
    'x-user-role': localStorage.getItem('x-user-role') || 'user',
  };

  const twoFaToken = localStorage.getItem('x-2fa-token');
  if (twoFaToken) authHeaders['x-2fa-token'] = twoFaToken;

  const response = await fetch('/graphql', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({ query, variables }),
  });

  const result = await response.json();

  if (!response.ok || result.errors?.length) {
    throw new ApiHttpError(
      response.status,
      result.errors?.[0]?.message || `GraphQL Error ${response.status}`,
    );
  }

  return result.data;
}

