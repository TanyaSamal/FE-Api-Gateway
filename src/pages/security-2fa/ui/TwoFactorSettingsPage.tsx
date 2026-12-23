import { AuthBar } from '@/features/auth-switcher/ui/AuthBar';

export function TwoFactorSettingsPage() {
  return (
    <>
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Безопасность и 2FA
        </h1>
        <p className="text-sm text-slate-500">
          Управление контекстом ABAC (<code className="font-mono text-xs">x-user-id</code>, <code className="font-mono text-xs">x-user-role</code>) и двухфакторной аутентификацией TOTP
        </p>
      </div>

      <AuthBar />
    </>
  );
}
