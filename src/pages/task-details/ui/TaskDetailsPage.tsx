import { Link, useNavigate, useParams } from '@tanstack/react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  CheckCircle2,
  Trash2,
  Loader2,
  AlertTriangle,
  Database,
} from 'lucide-react';
import { taskApi, taskKeys } from '@/entities/task/api/taskApi';

export function TaskDetailsPage() {
  const { taskId } = useParams({ strict: false });
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: task, isLoading, isError, error } = useQuery({
    queryKey: taskKeys.detail(taskId ?? ''),
    queryFn: () => taskApi.getTaskById(taskId!),
    enabled: Boolean(taskId),
  });

  const completeMutation = useMutation({
    mutationFn: () => taskApi.completeTask(task!.id, task!.version),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.all });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => taskApi.deleteTask(task!.id, task!.version),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.all });
      navigate({ to: '/' });
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16 text-slate-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-brand-600" />
        Восстановление состояния задачи из Event Store...
      </div>
    );
  }

  if (isError || !task) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        Ошибка загрузки задачи: {error?.message || 'Задача не найдена'}
      </div>
    );
  }

  const isCompleted = task.status.toUpperCase() === 'COMPLETED';
  const actionError = completeMutation.error || deleteMutation.error;

  return (
    <div className="space-y-4">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Назад к списку задач
      </Link>

      <div className="space-y-5 rounded-2xl border border-surface-border bg-surface-card p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900">{task.title}</h1>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600">
                v{task.version}
              </span>
            </div>
            <p className="mt-1 font-mono text-xs text-slate-400">
              ID: {task.id} • author: {task.authorId} • status: {task.status}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {!isCompleted && (
              <button
                type="button"
                disabled={completeMutation.isPending}
                onClick={() => completeMutation.mutate()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                Завершить
              </button>
            )}

            <button
              type="button"
              disabled={deleteMutation.isPending}
              onClick={() => deleteMutation.mutate()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700 transition hover:bg-red-100 disabled:opacity-50 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              Удалить
            </button>
          </div>
        </div>

        {task.description && (
          <div>
            <h2 className="mb-1 text-xs font-semibold text-slate-500">Описание</h2>
            <p className="text-sm text-slate-700">{task.description}</p>
          </div>
        )}

        <div>
          <h2 className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Database className="h-3.5 w-3.5 text-brand-600" />
            JSONB Метаданные (Event Store Replay)
          </h2>
          <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 font-mono text-xs text-slate-100">
            {JSON.stringify(task.metadata ?? {}, null, 2)}
          </pre>
        </div>

        {actionError && (
          <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{actionError.message}</span>
          </div>
        )}
      </div>
    </div>
  );
}
