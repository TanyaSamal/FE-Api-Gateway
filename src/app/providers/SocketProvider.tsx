import {
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { createTaskSocket } from '@/shared/api/socket';
import { taskKeys } from '@/entities/task/api/taskApi';
import type { Task } from '@/entities/task/model/types';
import { useAuthStore } from '@/entities/session/model/useAuthStore';
import { SocketContext } from './socketContext';

export function SocketProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const userId = useAuthStore((s) => s.userId);
  const [isConnected, setIsConnected] = useState(false);
  const [lastEventMessage, setLastEventMessage] = useState<string | null>(null);

  useEffect(() => {
    const socket = createTaskSocket();

    const handleConnect = () => setIsConnected(true);
    const handleDisconnect = () => setIsConnected(false);

    // 1. Обработка завершения задачи в реальном времени (TaskCompletedEvent)
    const handleTaskCompleted = (payload: {
      taskId?: string;
      id?: string;
      version?: number;
    }) => {
      const targetId = payload.taskId || payload.id;
      if (!targetId) return;

      // Мгновенно обновляем кэш всех списков задач в React Query
      queryClient.setQueriesData<Task[]>(
        { queryKey: taskKeys.list() },
        (oldTasks) => {
          if (!oldTasks) return oldTasks;
          return oldTasks.map((task) =>
            task.id === targetId
              ? {
                  ...task,
                  status: 'COMPLETED',
                  version: payload.version ?? task.version + 1,
                }
              : task,
          );
        },
      );

      queryClient.invalidateQueries({ queryKey: taskKeys.detail(targetId) });
      setLastEventMessage(`Задача #${targetId.slice(0, 8)} завершена (WS)`);
    };

    // 2. Обработка мягкого удаления задачи (TaskDeletedEvent)
    const handleTaskDeleted = (payload: { taskId?: string; id?: string }) => {
      const targetId = payload.taskId || payload.id;
      if (!targetId) return;

      queryClient.setQueriesData<Task[]>(
        { queryKey: taskKeys.list() },
        (oldTasks) => oldTasks?.filter((t) => t.id !== targetId),
      );
      setLastEventMessage(`Задача #${targetId.slice(0, 8)} удалена (WS)`);
    };

    // 3. Обработка AI-декомпозиции и любых других событий создания подзадач
    const handleAnyEvent = (eventName: string, payload: unknown) => {
      const lower = eventName.toLowerCase();
      if (lower.includes('ai') || lower.includes('breakdown') || lower.includes('created')) {
        // Подтягиваем новые подзадачи в список в реальном времени
        queryClient.invalidateQueries({ queryKey: taskKeys.list() });

        const count =
          Array.isArray(payload)
            ? payload.length
            : typeof payload === 'object' &&
                payload !== null &&
                'tasks' in payload &&
                Array.isArray((payload as { tasks: unknown[] }).tasks)
              ? (payload as { tasks: unknown[] }).tasks.length
              : null;

        setLastEventMessage(
          count
            ? `AI создал ${count} подзадач (WS: ${eventName})`
            : `Событие реального времени: ${eventName}`,
        );
      }
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('TaskCompletedEvent', handleTaskCompleted);
    socket.on('task.completed', handleTaskCompleted);
    socket.on('TaskDeletedEvent', handleTaskDeleted);
    socket.on('task.deleted', handleTaskDeleted);
    socket.onAny(handleAnyEvent);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('TaskCompletedEvent', handleTaskCompleted);
      socket.off('task.completed', handleTaskCompleted);
      socket.off('TaskDeletedEvent', handleTaskDeleted);
      socket.off('task.deleted', handleTaskDeleted);
      socket.offAny(handleAnyEvent);
      socket.disconnect();
    };
  }, [queryClient, userId]);

  return (
    <SocketContext.Provider value={{ isConnected, lastEventMessage }}>
      {children}
    </SocketContext.Provider>
  );
}
