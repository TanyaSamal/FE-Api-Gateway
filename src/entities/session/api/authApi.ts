import { apiRequest } from '@/shared/api/client';

export const authApi = {
  generate2FA: async (): Promise<string> => {
    const res = await apiRequest<
      string | { otpauthPath?: string; otpauthUrl?: string; secret?: string }
    >('/auth/2fa/generate', {
      method: 'POST',
    });

    const otpauthUrl =
      typeof res === 'string'
        ? res
        : res.otpauthPath || res.otpauthUrl || '';

    return otpauthUrl;
  },

  turnOn2FA: async (code: string): Promise<void> => {
    await apiRequest('/auth/2fa/turn-on', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
  },
};
