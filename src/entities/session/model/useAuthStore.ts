import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type UserRole = 'admin' | 'user';

interface AuthState {
  userId: string;
  role: UserRole;
  is2FAEnabled: boolean;
  twoFactorToken: string;

  setUserContext: (userId: string, role: UserRole) => void;
  confirmTwoFactor: (token: string) => void;
  disableTwoFactor: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      userId: 'user-1',
      role: 'user',
      is2FAEnabled: false,
      twoFactorToken: '',

      // При смене пользователя сбрасываем локальный статус 2FA для нового аккаунта
      setUserContext: (userId, role) =>
        set({ userId, role, is2FAEnabled: false, twoFactorToken: '' }),

      confirmTwoFactor: (token) =>
        set({
          is2FAEnabled: true,
          twoFactorToken: token,
        }),

      disableTwoFactor: () =>
        set({
          is2FAEnabled: false,
          twoFactorToken: '',
        }),
    }),
    {
      name: 'task-platform-auth',
    },
  ),
);
