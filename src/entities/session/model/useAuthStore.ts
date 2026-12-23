import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type UserRole = 'admin' | 'user';

interface AuthState {
  userId: string;
  role: UserRole;
  is2FAEnabled: boolean;
  twoFactorToken: string;
  totpSecret: string | null;

  setUserContext: (userId: string, role: UserRole) => void;
  confirmTwoFactor: (token: string, secret?: string | null) => void;
  disableTwoFactor: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      userId: 'user-1',
      role: 'user',
      is2FAEnabled: false,
      twoFactorToken: '',
      totpSecret: null,

      // При смене пользователя сбрасываем локальный статус 2FA для нового аккаунта
      setUserContext: (userId, role) =>
        set({ userId, role, is2FAEnabled: false, twoFactorToken: '', totpSecret: null, }),

      confirmTwoFactor: (token, secret) =>
        set((state) => ({
          is2FAEnabled: true,
          twoFactorToken: token,
          totpSecret: secret !== undefined ? secret : state.totpSecret,
        })),

      disableTwoFactor: () =>
        set({
          is2FAEnabled: false,
          twoFactorToken: '',
          totpSecret: null,
        }),
    }),
    {
      name: 'task-platform-auth',
    },
  ),
);
