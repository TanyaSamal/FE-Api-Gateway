import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { RefreshCw, BarChart3, CheckCircle2, Clock, AlertCircle, Layers } from 'lucide-react';
import { taskApi, taskKeys } from '@/entities/task/api/taskApi';

export function AnalyticsPage() {
  const [forceRefresh, setForceRefresh] = useState(false);

  const { data: stats = [], isLoading, isFetching, refetch } = useQuery({
    queryKey: taskKeys.stats(),
    queryFn: () => taskApi.getUserStats(undefined, forceRefresh),
  });

  const handleForceRefresh = async () => {
    setForceRefresh(true);
    setTimeout(() => {
      refetch().finally(() => setForceRefresh(false));
    }, 0);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
            <BarChart3 className="h-6 w-6 text-brand-600" />
            Аналитика (Materialized Views)
          </h1>
          <p className="text-sm text-slate-500">
            Данные из представления <code className="font-mono text-xs">user_tasks_stats_mv</code> (фоновое обновление каждые 30 сек)
          </p>
        </div>

        <button
          type="button"
          onClick={handleForceRefresh}
          disabled={isFetching}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-2xs transition hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin text-brand-600' : ''}`} />
          Обновить MV принудительно
        </button>
      </div>

      {isLoading ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Чтение материализованного представления...
        </div>
      ) : stats.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 py-12 text-center text-sm text-slate-500">
          Статистика по пользователям пока пуста.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {stats.map((row) => (
            <div
              key={row.authorId}
              className="rounded-2xl border border-surface-border bg-surface-card p-5 shadow-2xs space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="font-mono text-sm font-semibold text-slate-900">
                  {row.authorId}
                </span>
                <span className="text-[11px] text-slate-400">
                  Срез: {new Date(row.refreshedAt).toLocaleTimeString()}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <Layers className="h-3.5 w-3.5" />
                    Всего задач
                  </div>
                  <div className="mt-1 text-xl font-bold text-slate-900">
                    {row.totalCount}
                  </div>
                </div>

                <div className="rounded-xl bg-emerald-50/70 p-3">
                  <div className="flex items-center gap-1.5 text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Завершено
                  </div>
                  <div className="mt-1 text-xl font-bold text-emerald-700">
                    {row.completedCount}
                  </div>
                </div>

                <div className="rounded-xl bg-blue-50/70 p-3">
                  <div className="flex items-center gap-1.5 text-blue-700">
                    <Clock className="h-3.5 w-3.5" />
                    Активные
                  </div>
                  <div className="mt-1 text-xl font-bold text-blue-700">
                    {row.activeCount}
                  </div>
                </div>

                <div className="rounded-xl bg-amber-50/70 p-3">
                  <div className="flex items-center gap-1.5 text-amber-700">
                    <AlertCircle className="h-3.5 w-3.5" />
                    Просрочено
                  </div>
                  <div className="mt-1 text-xl font-bold text-amber-700">
                    {row.overdueCount}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
