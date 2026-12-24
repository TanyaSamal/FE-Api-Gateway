import { Loader2, CheckCircle2, Circle, Clock, Eye, Wifi, WifiOff } from 'lucide-react';
import { CreateTaskForm } from '@/features/task-create/ui/CreateTaskForm';
import { useFilteredTasks } from '@/features/task-filter/model/useFilteredTasks';
import { TaskFilterBar } from '@/features/task-filter/ui/TaskFilterBar';
import { Link } from '@tanstack/react-router';
import { AiBreakdownWidget } from '@/features/ai-breakdown/ui/AiBreakdownWidget';
import { useSocketStatus } from '@/app/providers/socketContext';

export function TaskBoard() {
  const { isConnected, lastEventMessage } = useSocketStatus();
  const { data: tasks = [], isLoading, isError, error } = useFilteredTasks();

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Задачи
          </h1>
          <p className="text-sm text-slate-500">
            Подключено к NestJS API Gateway (:3001) • Optimistic UI
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Индикатор WebSocket подключения */}
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-xs ${
              isConnected
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-slate-100 text-slate-500'
            }`}
          >
            {isConnected ? (
              <Wifi className="h-3 w-3 text-emerald-600" />
            ) : (
              <WifiOff className="h-3 w-3 text-slate-400" />
            )}
            {isConnected ? 'WS Live' : 'WS Offline'}
          </span>

        </div>
      </header>

      <AiBreakdownWidget />

      {/* Уведомление о входящем WebSocket-событии */}
      {lastEventMessage && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-2 text-xs text-emerald-800">
          ⚡ {lastEventMessage}
        </div>
      )}

      <CreateTaskForm />
      <TaskFilterBar />

      {isLoading ? (
        <div className="flex items-center justify-center py-12 text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-brand-600" />
          Загрузка задач из PostgreSQL...
        </div>
      ) : isError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Не удалось загрузить задачи: {error.message}
        </div>
      ) : tasks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 py-12 text-center text-sm text-slate-500">
          Активных задач пока нет. Создайте первую выше!
        </div>
      ) : (
        <ul className="space-y-3">
          {tasks.map((task) => {
            const isOptimistic = task.id.startsWith('optimistic-');

            return (
              <li
                key={task.id}
                className={`flex items-start justify-between rounded-xl border p-4 transition-all ${
                  isOptimistic
                    ? 'border-brand-500/40 bg-brand-50/40 opacity-85'
                    : 'border-surface-border bg-surface-card shadow-2xs'
                }`}
              >
                <div className="flex items-start gap-3">
                  {task.status === 'COMPLETED' ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-600 shrink-0" />
                  ) : (
                    <Circle className="mt-0.5 h-5 w-5 text-slate-400 shrink-0" />
                  )}
                  <div>
                    {isOptimistic ? (
                      <h3 className="font-medium text-slate-900">{task.title}</h3>
                    ) : (
                      <Link
                        to="/tasks/$taskId"
                        params={{ taskId: task.id }}
                        className="font-medium text-slate-900 transition hover:text-brand-600"
                      >
                        {task.title}
                      </Link>
                    )}
                    {task.description && (
                      <p className="mt-0.5 text-sm text-slate-600">
                        {task.description}
                      </p>
                    )}
                    <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
                      <span className="font-mono">author: {task.authorId}</span>
                      <span>•</span>
                      <span>{task.status}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isOptimistic ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-brand-50 px-2 py-1 text-xs font-medium text-brand-700">
                      <Clock className="h-3 w-3 animate-pulse" />
                      Сохранение...
                    </span>
                  ) : (
                    <>
                      <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-xs font-medium text-slate-600">
                        v{task.version}
                      </span>
                      <Link
                        to="/tasks/$taskId"
                        params={{ taskId: task.id }}
                        title="Детали задачи и Event Store Replay"
                        className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </Link>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
