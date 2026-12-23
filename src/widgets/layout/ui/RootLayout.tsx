import { Link, Outlet } from '@tanstack/react-router';
import { CheckSquare, BarChart3, ShieldCheck, Plus } from 'lucide-react';
import { useAuthStore } from '@/entities/session/model/useAuthStore';

export function RootLayout() {
  const { userId, role, is2FAEnabled } = useAuthStore();

  const linkBaseClass =
    'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition text-slate-600 hover:bg-slate-100 hover:text-slate-900';
  const activeProps = {
    className: '!bg-brand-50 !text-brand-700',
  };

  return (
    <div className="min-h-screen bg-surface-ground">
      <header className="sticky top-0 z-30 border-b border-surface-border bg-white/90 backdrop-blur-xs">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-6 py-3">
          <nav className="flex items-center gap-1">
            <Link
              to="/"
              activeOptions={{ exact: true }}
              className={linkBaseClass}
              activeProps={activeProps}
            >
              <CheckSquare className="h-4 w-4" />
              Список задач
            </Link>

            <Link
              to="/analytics"
              className={linkBaseClass}
              activeProps={activeProps}
            >
              <BarChart3 className="h-4 w-4" />
              Аналитика (MV)
            </Link>

            <Link
              to="/settings/2fa"
              className={linkBaseClass}
              activeProps={activeProps}
            >
              <ShieldCheck className="h-4 w-4" />
              Настройки 2FA
              {is2FAEnabled && (
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              )}
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <span className="hidden rounded-full bg-slate-100 px-2.5 py-1 font-mono text-[11px] text-slate-600 sm:inline-block">
              {userId} ({role})
            </span>

            <Link
              to="/tasks/new"
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-medium text-white shadow-2xs transition hover:bg-brand-700"
            >
              <Plus className="h-3.5 w-3.5" />
              Сложная задача
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl p-6">
        <Outlet />
      </main>
    </div>
  );
}
