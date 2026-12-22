import { useQuery } from '@tanstack/react-query';
import { taskApi, taskKeys } from '@/entities/task/api/taskApi';
import type { Task } from '@/entities/task/model/types';
import { useAuthStore } from '@/entities/session/model/useAuthStore';
import { useTaskFilterStore } from './useTaskFilterStore';
import { useDebouncedValue } from '@/shared/lib/useDebouncedValue';

export function useFilteredTasks() {
  const userId = useAuthStore((s) => s.userId);
  const { searchQuery, statusFilter, onlyMine, searchMode } =
    useTaskFilterStore();

  const debouncedSearchQuery = useDebouncedValue(searchQuery, 400);

  const instantQuery = searchQuery.trim().toLowerCase();
  const debouncedNormalized = debouncedSearchQuery.trim().toLowerCase();

  const isSemanticMode = searchMode === 'semantic';
  const isSemanticReady = isSemanticMode && debouncedNormalized.length >= 3;

  // 1. Основной GraphQL-список задач (для обычного режима — без задержки)
  const listQuery = useQuery({
    queryKey: [...taskKeys.list(), userId],
    queryFn: taskApi.getTasks,
    enabled: !isSemanticReady,
    select: (tasks: Task[]) =>
      tasks.filter((task) => {
        if (onlyMine && task.authorId !== userId) return false;

        if (
          statusFilter !== 'ALL' &&
          task.status.toUpperCase() !== statusFilter
        ) {
          return false;
        }

        if (!isSemanticMode && instantQuery) {
          const inTitle = task.title.toLowerCase().includes(instantQuery);
          const inDesc = task.description
            ?.toLowerCase()
            .includes(instantQuery);
          if (!inTitle && !inDesc) return false;
        }

        return true;
      }),
  });

  // 2. Семантический векторный поиск (pgvector) — с debounce 400 мс
  const semanticQuery = useQuery({
    queryKey: [
      ...taskKeys.all,
      'similar',
      debouncedNormalized,
      statusFilter,
      onlyMine,
      userId,
    ],
    queryFn: () => taskApi.searchSimilarTasks(debouncedSearchQuery.trim()),
    enabled: isSemanticReady,
    select: (tasks: Task[]) =>
      tasks.filter((task) => {
        if (onlyMine && task.authorId !== userId) return false;
        if (
          statusFilter !== 'ALL' &&
          task.status.toUpperCase() !== statusFilter
        ) {
          return false;
        }
        return true;
      }),
  });

  return isSemanticReady ? semanticQuery : listQuery;
}
