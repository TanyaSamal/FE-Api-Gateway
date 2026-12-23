import {
  createRootRoute,
  createRoute,
  createRouter,
} from '@tanstack/react-router';
import { TaskBoard } from '@/widgets/task-board/ui/TaskBoard';
import { TaskEditorPage } from '@/pages/task-editor/ui/TaskEditorPage';
import { AnalyticsPage } from '@/pages/analytics/ui/AnalyticsPage';
import { TwoFactorSettingsPage } from '@/pages/security-2fa/ui/TwoFactorSettingsPage';
import { RootLayout } from '@/widgets/layout/ui/RootLayout';
import { TaskDetailsPage } from '@/pages/task-details/ui/TaskDetailsPage';

// 1. Корневой маршрут
const rootRoute = createRootRoute({
  component: RootLayout,
});

// 2. Список задач
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: TaskBoard,
});

// 3. Создание сложной задачи
const createTaskRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/tasks/new',
  component: () => <TaskEditorPage />,
});

// 4. Детали задачи, завершение и удаление (динамический параметр $taskId)
const taskDetailsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/tasks/$taskId',
  component: TaskDetailsPage,
});

// 5. Аналитика из Materialized Views
const analyticsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/analytics',
  component: AnalyticsPage,
});

// 6. Настройки 2FA
const twoFactorRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/settings/2fa',
  component: TwoFactorSettingsPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  createTaskRoute,
  taskDetailsRoute,
  analyticsRoute,
  twoFactorRoute,
]);

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
});

// Регистрация типов роутера для автодополнения <Link to="..." /> во всём проекте
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
