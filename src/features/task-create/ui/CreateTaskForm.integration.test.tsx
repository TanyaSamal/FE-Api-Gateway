import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { http, HttpResponse, delay } from 'msw';
import { server } from '@/shared/config/test/mswServer';
import { resetMockTasksDb } from '@/shared/config/test/mswHandlers';
import { TaskBoard } from '@/widgets/task-board/ui/TaskBoard';

// Мокаем TanStack Router Link для изолированного рендера в jsdom
vi.mock('@tanstack/react-router', () => ({
  Link: ({
    children,
    className,
  }: {
    children: React.ReactNode;
    className?: string;
  }) => <a className={className}>{children}</a>,
}));

// Мокаем useVirtualizer, т.к. в jsdom высота контейнера равна 0px
vi.mock('@tanstack/react-virtual', () => ({
  useVirtualizer: ({ count }: { count: number }) => ({
    getTotalSize: () => count * 136,
    getVirtualItems: () =>
      Array.from({ length: count }, (_, index) => ({
        index,
        key: index,
        start: index * 136,
      })),
    measureElement: () => {},
  }),
}));

function renderWithQueryClient(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
  );
}

describe('CreateTaskForm + TaskBoard Optimistic UI Integration', () => {
  beforeEach(() => {
    resetMockTasksDb();
  });

  it('мгновенно добавляет оптимистичную задачу в список и заменяет её реальной после ответа сервера', async () => {
    const user = userEvent.setup();
    renderWithQueryClient(<TaskBoard />);

    // 1. Дожидаемся загрузки начальной задачи из MSW (GraphQL)
    expect(
      await screen.findByText('Настроить PgBouncer в режиме transaction'),
    ).toBeInTheDocument();

    // 2. Заполняем форму создания задачи
    const titleInput = screen.getByPlaceholderText(/название/i);
    const descriptionInput = screen.queryByPlaceholderText(/подробное описание (используется для векторного поиска)/i);

    await user.type(titleInput, 'Покрыть фронтенд тестами Vitest + MSW');
    if (descriptionInput) {
      await user.type(descriptionInput, 'Проверка Optimistic Update');
    }

    // 3. Отправляем форму
    const submitBtn = screen.getByRole('button', { name: /создать/i });
    await user.click(submitBtn);

    // 4. OPTIMISTIC UI: задача появляется в DOM сразу, пока POST /tasks ещё выполняется (delay 150ms)
    expect(
      await screen.findByText('Покрыть фронтенд тестами Vitest + MSW'),
    ).toBeInTheDocument();
    expect(screen.getByText(/Сохранение\.\.\./i)).toBeInTheDocument();

    // 5. После ответа 201 от MSW временный бейдж "Сохранение..." исчезает и появляется реальная версия v1
    await waitFor(() => {
      expect(screen.queryByText(/Сохранение\.\.\./i)).not.toBeInTheDocument();
    });

    expect(
      screen.getByText('Покрыть фронтенд тестами Vitest + MSW'),
    ).toBeInTheDocument();
    expect(screen.getAllByText('v1').length).toBeGreaterThanOrEqual(2);
  });

  it('откатывает оптимистичную задачу при ошибке сервера (HTTP 500)', async () => {
    server.use(
      http.post('*/tasks', async () => {
        await delay(100);
        return HttpResponse.json(
          { message: 'Database shard unavailable' },
          { status: 500 },
        );
      }),
    );

    const user = userEvent.setup();
    renderWithQueryClient(<TaskBoard />);

    expect(
      await screen.findByText('Настроить PgBouncer в режиме transaction'),
    ).toBeInTheDocument();

    const titleInput = screen.getByPlaceholderText(/название/i);
    await user.type(titleInput, 'Задача которая упадёт с 500');

    const submitBtn = screen.getByRole('button', { name: /создать/i });
    await user.click(submitBtn);

    // Сначала задача оптимистично отрисовалась
    expect(
      await screen.findByText('Задача которая упадёт с 500'),
    ).toBeInTheDocument();

    // После 500 Internal Server Error кэш откатывается и задача исчезает из списка
    await waitFor(() => {
      expect(
        screen.queryByText('Задача которая упадёт с 500'),
      ).not.toBeInTheDocument();
    });
  });
});
