import { Loader2, Clock, Eye, Wifi, WifiOff } from 'lucide-react';
import { CreateTaskForm } from '@/features/task-create/ui/CreateTaskForm';
import { useFilteredTasks } from '@/features/task-filter/model/useFilteredTasks';
import { TaskFilterBar } from '@/features/task-filter/ui/TaskFilterBar';
import { Link } from '@tanstack/react-router';
import { AiBreakdownWidget } from '@/features/ai-breakdown/ui/AiBreakdownWidget';
import { useSocketStatus } from '@/app/providers/socketContext';
import { TaskCard } from '@/entities/task/ui';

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
              <li key={task.id}>
                <TaskCard
                  task={task}
                  className={
                    isOptimistic
                      ? 'border-brand-500/40 bg-brand-50/40 opacity-85'
                      : 'border-surface-border bg-surface-card shadow-2xs'
                  }
                >
                  <TaskCard.Header
                    showVersion={!isOptimistic}
                    titleSlot={
                      isOptimistic ? (
                        task.title
                      ) : (
                        <Link
                          to="/tasks/$taskId"
                          params={{ taskId: task.id }}
                          className="transition hover:text-brand-600"
                        >
                          {task.title}
                        </Link>
                      )
                    }
                    rightSlot={
                      isOptimistic ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-brand-50 px-2 py-1 text-xs font-medium text-brand-700">
                          <Clock className="h-3 w-3 animate-pulse" />
                          Сохранение...
                        </span>
                      ) : (
                        <Link
                          to="/tasks/$taskId"
                          params={{ taskId: task.id }}
                          title="Детали задачи и Event Store Replay"
                          className="inline-flex rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Link>
                      )
                    }
                  />

                  <TaskCard.Description clampLines={2} />

                  <TaskCard.Tags showMetadataEntries={true} />

                  {!isOptimistic && (
                    <TaskCard.Footer>
                      <span className="font-mono text-xs text-slate-400">
                        {task.status}
                      </span>

                      <Link
                        to="/tasks/$taskId"
                        params={{ taskId: task.id }}
                        className="text-xs font-medium text-brand-600 transition hover:text-brand-700"
                      >
                        Детали и Event Store →
                      </Link>
                    </TaskCard.Footer>
                  )}
                </TaskCard>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
