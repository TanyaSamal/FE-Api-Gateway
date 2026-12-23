import { useAuthStore } from "@/entities/session/model/useAuthStore";
import * as OTPAuth from 'otpauth';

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

function getAuthHeaders(): Record<string, string> {
  const { userId, role, is2FAEnabled, twoFactorToken, totpSecret } =
    useAuthStore.getState();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-user-id': userId || 'user-1',
    'x-user-role': role || 'user',
  };

  if (is2FAEnabled && totpSecret) {
    const totp = new OTPAuth.TOTP({
      algorithm: 'SHA1',
      digits: 6,
      period: 30,
      secret: OTPAuth.Secret.fromBase32(totpSecret),
    });
    headers['x-2fa-token'] = totp.generate();
  } else if (twoFactorToken) {
    headers['x-2fa-token'] = twoFactorToken;
  }

  return headers;
}

interface RequestOptions extends RequestInit {
  version?: number;
}

export async function apiRequest<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { version, headers, ...rest } = options;
  const authHeaders = getAuthHeaders();

  if (version !== undefined) {
    authHeaders['If-Match'] = String(version);
  }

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

  const response = await fetch('/graphql', {
    method: 'POST',
    headers: getAuthHeaders(),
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

