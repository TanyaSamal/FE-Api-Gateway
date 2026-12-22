import { useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  UserCog,
  Loader2,
  X,
  QrCode,
} from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { QRCodeSVG } from 'qrcode.react';
import { useAuthStore, type UserRole } from '@/entities/session/model/useAuthStore';
import { authApi } from '@/entities/session/api/authApi';

export function AuthBar() {
  const {
    userId,
    role,
    is2FAEnabled,
    twoFactorToken,
    setUserContext,
    confirmTwoFactor,
    disableTwoFactor,
  } = useAuthStore();

  const [qrData, setQrData] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState('');

  // Шаг 1: Запрос otpauthPath на бэкенде для генерации QR-кода
  const generateMutation = useMutation({
    mutationFn: authApi.generate2FA,
    onSuccess: (data) => {
      setQrData(data);
      setOtpCode('');
    },
  });

  // Шаг 2: Верификация 6-значного кода из приложения и активация 2FA
  const turnOnMutation = useMutation({
    mutationFn: (code: string) => authApi.turnOn2FA(code),
    onSuccess: (_, code) => {
      confirmTwoFactor(code);
      setQrData(null);
      setOtpCode('');
    },
  });

  const handleToggle2FA = () => {
    if (is2FAEnabled) {
      disableTwoFactor();
      return;
    }
    generateMutation.mutate();
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-surface-border bg-surface-card p-3 text-xs shadow-2xs">
        {/* Переключатель пользователя и ABAC-роли */}
        <div className="flex items-center gap-1.5">
          <UserCog className="h-4 w-4 text-slate-500" />
          <select
            value={userId}
            onChange={(e) => setUserContext(e.target.value, role)}
            className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-slate-700 outline-none focus:border-brand-500"
          >
            <option value="user-1">user-1</option>
            <option value="user-2">user-2</option>
            <option value="admin">admin</option>
          </select>

          <select
            value={role}
            onChange={(e) => setUserContext(userId, e.target.value as UserRole)}
            className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-slate-700 outline-none focus:border-brand-500"
          >
            <option value="user">role: user</option>
            <option value="admin">role: admin</option>
          </select>
        </div>

        {/* Статус и кнопка запуска 2FA */}
        <div className="ml-auto flex items-center gap-2">
          {generateMutation.isError && (
            <span className="text-red-600">
              {generateMutation.error.message}
            </span>
          )}

          <button
            type="button"
            disabled={generateMutation.isPending}
            onClick={handleToggle2FA}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition cursor-pointer disabled:opacity-50 ${
              is2FAEnabled
                ? 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                : 'border border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100'
            }`}
          >
            {generateMutation.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : is2FAEnabled ? (
              <ShieldCheck className="h-3.5 w-3.5" />
            ) : (
              <ShieldAlert className="h-3.5 w-3.5" />
            )}
            {is2FAEnabled ? '2FA Активна (Сбросить)' : 'Подключить 2FA'}
          </button>

          {/* Поле для актуального TOTP-кода (уходит в заголовок x-2fa-token) */}
          {is2FAEnabled && (
            <input
              type="text"
              value={twoFactorToken}
              onChange={(e) =>
                confirmTwoFactor(e.target.value.replace(/\D/g, ''))
              }
              placeholder="Текущий 6-значный код"
              maxLength={6}
              title="Актуальный 6-значный код из Authenticator для заголовка x-2fa-token"
              className="w-36 rounded-md border border-emerald-300 px-2 py-1 text-center font-mono outline-none focus:border-emerald-500"
            />
          )}
        </div>
      </div>

      {/* Модальное окно сканирования QR-кода */}
      {qrData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-2xs">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-semibold text-slate-900">
                <QrCode className="h-5 w-5 text-brand-600" />
                Настройка 2FA ({userId})
              </div>
              <button
                type="button"
                onClick={() => setQrData(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-2 text-xs text-slate-500">
              Отсканируйте QR-код в приложении (Google Authenticator, Authy) и
              введите 6-значный код для подтверждения.
            </p>

            <div className="my-4 flex flex-col items-center justify-center rounded-xl border border-slate-100 bg-slate-50 p-4">
              {qrData ? (
                <div className="rounded-lg bg-white p-3 shadow-2xs">
                  <QRCodeSVG value={qrData} size={176} />
                </div>
              ) : (
                <p className="text-xs text-amber-600">
                  Бэкенд не вернул ссылку otpauthPath
                </p>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (otpCode.trim().length >= 6) {
                  turnOnMutation.mutate(otpCode.trim());
                }
              }}
              className="space-y-3"
            >
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                autoFocus
                className="w-full rounded-lg border border-slate-300 py-2 text-center font-mono text-lg tracking-widest outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              />

              {turnOnMutation.isError && (
                <p className="text-center text-xs text-red-600">
                  {turnOnMutation.error.message}
                </p>
              )}

              <button
                type="submit"
                disabled={otpCode.length < 6 || turnOnMutation.isPending}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 py-2 text-sm font-medium text-white transition hover:bg-brand-700 disabled:opacity-50 cursor-pointer"
              >
                {turnOnMutation.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                Подтвердить и включить 2FA
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
