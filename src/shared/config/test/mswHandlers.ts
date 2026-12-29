import { http, HttpResponse, delay } from 'msw';
import type { Task } from '@/entities/task/model/types';

function createInitialTasks(): Task[] {
  return [
    {
      id: 'task-101',
      title: 'Настроить PgBouncer в режиме transaction',
      description: 'Проверить совместимость с prepared statements',
      status: 'PENDING',
      isCompleted: false,
      isDeleted: false,
      authorId: 'user-1',
      version: 1,
      createdAt: '2026-12-29T10:00:00.000Z',
      updatedAt: '2026-12-29T10:00:00.000Z',
    },
  ];
}

export let mockTasksDb: Task[] = createInitialTasks();

export function resetMockTasksDb() {
  mockTasksDb = createInitialTasks();
}

export const handlers = [
  // Перехват всех GraphQL-запросов (Query tasks)
  http.post('*/graphql', async () => {
    return HttpResponse.json({
      data: {
        tasks: mockTasksDb,
      },
    });
  }),

  // REST GET /tasks
  http.get('*/tasks', () => {
    return HttpResponse.json(mockTasksDb);
  }),

  // REST POST /tasks с задержкой для проверки Optimistic UI
  http.post('*/tasks', async ({ request }) => {
    const body = (await request.json()) as {
      title: string;
      description?: string;
      metadata?: Record<string, unknown>;
    };

    await delay(150);

    const now = new Date().toISOString();
    const createdTask: Task = {
      id: 'task-real-999',
      title: body.title,
      description: body.description ?? '',
      status: 'PENDING',
      isCompleted: false,
      isDeleted: false,
      authorId: request.headers.get('x-user-id') ?? 'user-1',
      version: 1,
      createdAt: now,
      updatedAt: now,
      metadata: body.metadata,
    };

    mockTasksDb = [createdTask, ...mockTasksDb];

    return HttpResponse.json(createdTask, { status: 201 });
  }),

  // REST POST /tasks/ai-breakdown
  http.post('*/tasks/ai-breakdown', async ({ request }) => {
    const body = (await request.json()) as { goal: string };

    await delay(100);

    const now = new Date().toISOString();
    const subtasks: Task[] = [
      {
        id: 'ai-sub-1',
        title: `Подшаг 1 для: ${body.goal}`,
        description: 'Сгенерировано AiService',
        status: 'PENDING',
        isCompleted: false,
        isDeleted: false,
        authorId: 'user-1',
        version: 1,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'ai-sub-2',
        title: `Подшаг 2 для: ${body.goal}`,
        description: 'Сгенерировано AiService',
        status: 'PENDING',
        isCompleted: false,
        isDeleted: false,
        authorId: 'user-1',
        version: 1,
        createdAt: now,
        updatedAt: now,
      },
    ];

    mockTasksDb = [...subtasks, ...mockTasksDb];

    return HttpResponse.json({ tasks: subtasks }, { status: 201 });
  }),
];
