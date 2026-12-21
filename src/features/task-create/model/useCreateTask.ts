import { useMutation, useQueryClient } from '@tanstack/react-query';
import { taskApi, taskKeys } from '@/entities/task/api/taskApi';
import type { CreateTaskDto, Task } from '@/entities/task/model/types';

export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreateTaskDto) => taskApi.createTask(dto),

    onMutate: async (newTaskDto) => {
      // 1. Отменяем исходящие refetch-запросы, чтобы они не перезаписали оптимистичное обновление
      await queryClient.cancelQueries({ queryKey: taskKeys.list() });

      // 2. Сохраняем предыдущее состояние кэша на случай ошибки
      const previousTasks = queryClient.getQueryData<Task[]>(taskKeys.list());

      // 3. Создаём временную задачу для мгновенного рендера
      const now = new Date().toISOString();
      const optimisticTask: Task = {
        id: `optimistic-${crypto.randomUUID()}`,
        title: newTaskDto.title,
        description: newTaskDto.description ?? null,
        status: 'OPEN',
        authorId: localStorage.getItem('x-user-id') || 'user-1',
        metadata: newTaskDto.metadata ?? {},
        version: 1,
        isCompleted: false,
        isDeleted: false,
        createdAt: now,
        updatedAt: now,
      };

      // 4. Мгновенно обновляем кэш списка задач
      queryClient.setQueryData<Task[]>(taskKeys.list(), (old = []) => [
        optimisticTask,
        ...old,
      ]);

      return { previousTasks };
    },

    onError: (_error, _newTaskDto, context) => {
      // Откатываем кэш к снимку при сбое бэкенда
      if (context?.previousTasks) {
        queryClient.setQueryData(taskKeys.list(), context.previousTasks);
      }
    },

    onSettled: () => {
      // Синхронизируем с реальными данными из PostgreSQL (настоящий UUID, version, timestamps)
      queryClient.invalidateQueries({ queryKey: taskKeys.list() });
    },
  });
}
