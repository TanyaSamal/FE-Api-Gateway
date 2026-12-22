import { apiRequest, graphqlRequest } from '@/shared/api/client';
import type { CreateTaskDto, Task } from '../model/types';

export const taskKeys = {
  all: ['tasks'] as const,
  list: () => [...taskKeys.all, 'list'] as const,
  detail: (id: string) => [...taskKeys.all, 'detail', id] as const,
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

  createTask: async (dto: CreateTaskDto): Promise<Task> => {
    const res = await apiRequest<Task | { data: Task }>('/tasks', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
    return unwrap(res);
  },

  searchSimilarTasks: async (query: string, limit = 10): Promise<Task[]> => {
    const params = new URLSearchParams({ query, limit: String(limit) });
    const res = await apiRequest<Task[] | { data: Task[] }>(
      `/tasks/search/similar?${params.toString()}`,
    );
    return unwrap(res);
  },
};
