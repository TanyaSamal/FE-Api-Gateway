import { z } from 'zod';

export const taskFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Минимум 3 символа')
    .max(120, 'Максимум 120 символов'),
  description: z
    .string()
    .max(1000, 'Описание не должно превышать 1000 символов')
    .optional(),
  priority: z.enum(['low', 'medium', 'high', 'critical']),
  dueDate: z.string().optional(),
  tags: z
    .array(
      z.object({
        value: z
          .string()
          .trim()
          .min(1, 'Тег не может быть пустым')
          .max(24, 'Максимум 24 символа'),
      }),
    )
    .max(10, 'Максимум 10 тегов'),
  customMetadata: z.array(
    z.object({
      key: z
        .string()
        .trim()
        .min(1, 'Укажите ключ')
        .regex(/^[a-zA-Z0-9_-]+$/, 'Только латиница, цифры, _ и -'),
      value: z.string().trim().min(1, 'Укажите значение'),
    }),
  ),
});

export type TaskFormValues = z.infer<typeof taskFormSchema>;

/** Преобразование формы в DTO для NestJS (упаковка в JSONB metadata) */
export function mapFormToCreateDto(values: TaskFormValues) {
  const extraFields = Object.fromEntries(
    values.customMetadata.map((item) => [item.key, item.value]),
  );

  return {
    title: values.title,
    description: values.description?.trim() || undefined,
    metadata: {
      priority: values.priority,
      ...(values.dueDate ? { dueDate: values.dueDate } : {}),
      tags: values.tags.map((t) => t.value),
      ...extraFields,
    },
  };
}

/** Обратное преобразование существующей задачи (из GET /tasks/:id) в форму */
export function mapTaskToFormValues(task?: {
  title: string;
  description?: string | null;
  metadata?: Record<string, unknown>;
}): TaskFormValues {
  if (!task) {
    return {
      title: '',
      description: '',
      priority: 'medium',
      dueDate: '',
      tags: [],
      customMetadata: [],
    };
  }

  const meta = task.metadata ?? {};
  const rawPriority = String(meta.priority ?? 'medium');
  const priority = (
    ['low', 'medium', 'high', 'critical'].includes(rawPriority)
      ? rawPriority
      : 'medium'
  ) as TaskFormValues['priority'];

  const tags = Array.isArray(meta.tags)
    ? meta.tags.map((t) => ({ value: String(t) }))
    : [];

  const reservedKeys = new Set(['priority', 'dueDate', 'tags']);
  const customMetadata = Object.entries(meta)
    .filter(([key]) => !reservedKeys.has(key))
    .map(([key, val]) => ({
      key,
      value: typeof val === 'object' ? JSON.stringify(val) : String(val),
    }));

  return {
    title: task.title,
    description: task.description ?? '',
    priority,
    dueDate: typeof meta.dueDate === 'string' ? meta.dueDate : '',
    tags,
    customMetadata,
  };
}
