import { apiRequest, graphqlRequest } from '@/shared/api/client';
import type { CreateTaskDto, Task, UserTaskStats } from '../model/types';

export const taskKeys = {
  all: ['tasks'] as const,
  list: () => [...taskKeys.all, 'list'] as const,
  detail: (id: string) => [...taskKeys.all, 'detail', id] as const,
  stats: (authorId?: string) => [...taskKeys.all, 'stats', authorId ?? 'all'] as const,
};

const GET_TASKS_QUERY = `
  query GetTasks {
    tasks {
      id
      title
      description
      status
      authorId
      version
      createdAt
    }
  }
`;

// Хелпер на случай, если бэкенд возвращает { data: T } или сразу T
function unwrap<T>(response: T | { data: T }): T {
  if (response && typeof response === 'object' && 'data' in response) {
    return (response as { data: T }).data;
  }
  return response as T;
}

export const taskApi = {
  getTasks: async (): Promise<Task[]> => {
    const data = await graphqlRequest<{ tasks: Task[] }>(GET_TASKS_QUERY);
    return data.tasks ?? [];
  },

  getTaskById: async (id: string): Promise<Task> => {
    const res = await apiRequest<Task | { data: Task }>(`/tasks/${id}`);
    return unwrap(res);
  },

  createTask: async (dto: CreateTaskDto): Promise<Task> => {
    const res = await apiRequest<Task | { data: Task }>('/tasks', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
    return unwrap(res);
  },

    completeTask: async (id: string, version: number): Promise<Task> => {
    const res = await apiRequest<Task | { data: Task }>(`/tasks/${id}/complete`, {
      method: 'PATCH',
      version, // Заголовок If-Match
    });
    return unwrap(res);
  },

  deleteTask: async (id: string, version: number): Promise<void> => {
    await apiRequest(`/tasks/${id}`, {
      method: 'DELETE',
      version, // Заголовок If-Match
    });
  },

  searchSimilarTasks: async (query: string, limit = 10): Promise<Task[]> => {
    const params = new URLSearchParams({ query, limit: String(limit) });
    const res = await apiRequest<Task[] | { data: Task[] }>(
      `/tasks/search/similar?${params.toString()}`,
    );
    return unwrap(res);
  },

  getUserStats: async (
    authorId?: string,
    forceRefresh = false,
  ): Promise<UserTaskStats[]> => {
    const params = new URLSearchParams();
    if (authorId) params.set('authorId', authorId);
    if (forceRefresh) params.set('forceRefresh', 'true');

    const query = params.toString();
    const res = await apiRequest<UserTaskStats[] | { data: UserTaskStats[] }>(
      `/tasks/stats/users${query ? `?${query}` : ''}`,
    );
    return unwrap(res);
  },

  aiBreakdown: async (goal: string): Promise<Task[]> => {
    const res = await apiRequest<Task[] | { tasks?: Task[]; data?: Task[] }>(
      '/tasks/ai-breakdown',
      {
        method: 'POST',
        body: JSON.stringify({ goal }),
      },
    );

    if (Array.isArray(res)) return res;
    if (res && typeof res === 'object') {
      if ('tasks' in res && Array.isArray(res.tasks)) return res.tasks;
      if ('data' in res && Array.isArray(res.data)) return res.data;
    }
    return [];
  },
};
