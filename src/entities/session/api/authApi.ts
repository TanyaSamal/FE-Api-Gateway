import { apiRequest } from '@/shared/api/client';
import * as OTPAuth from 'otpauth';

export const authApi = {
  generate2FA: async (): Promise<{ otpauthUrl: string, secret: string }> => {
    const res = await apiRequest<
      string | { otpauthPath?: string; otpauthUrl?: string; secret?: string }
    >('/auth/2fa/generate', {
      method: 'POST',
    });

    const otpauthUrl =
      typeof res === 'string'
        ? res
        : res.otpauthPath || res.otpauthUrl || '';

    const parsedTotp = OTPAuth.URI.parse(otpauthUrl);
    const secret = parsedTotp.secret.base32;

    return { otpauthUrl, secret };
  },

  turnOn2FA: async (code: string): Promise<void> => {
    await apiRequest('/auth/2fa/turn-on', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
  },
};
