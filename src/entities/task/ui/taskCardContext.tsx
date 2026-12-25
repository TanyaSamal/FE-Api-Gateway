import { createContext, useContext } from 'react';
import type { Task } from '../model/types';

export interface TaskCardContextValue {
  task: Task;
  isCompleted: boolean;
  isHighlighted: boolean;
}

export const TaskCardContext = createContext<TaskCardContextValue | null>(null);

export function useTaskCardContext(): TaskCardContextValue {
  const context = useContext(TaskCardContext);

  if (!context) {
    throw new Error(
      'Подкомпоненты <TaskCard.*> должны использоваться строго внутри <TaskCard>.',
    );
  }

  return context;
}
