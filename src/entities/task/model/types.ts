export type TaskStatus = 'PENDING' | 'OPEN' | 'COMPLETED';

export interface Task {
  id: string;
  title: string;
  description?: string | null;
  status: TaskStatus;
  authorId: string;
  metadata?: Record<string, unknown>;
  version: number;
  isCompleted: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskDto {
  title: string;
  description?: string;
  metadata?: Record<string, unknown>;
}

export interface UserTaskStats {
  authorId: string;
  completedCount: number;
  overdueCount: number;
  activeCount: number;
  totalCount: number;
  refreshedAt: string;
}
