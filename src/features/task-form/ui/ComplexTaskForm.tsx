import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2, Tag, Database, Save, Loader2, AlertTriangle } from 'lucide-react';
import {
  taskFormSchema,
  mapFormToCreateDto,
  type TaskFormValues,
} from '../model/taskFormSchema';
import type { CreateTaskDto } from '@/entities/task/model/types';

interface ComplexTaskFormProps {
  defaultValues: TaskFormValues;
  isSubmitting: boolean;
  serverError: Error | null;
  onSubmitDto: (dto: CreateTaskDto) => void;
}

export function ComplexTaskForm({
  defaultValues,
  isSubmitting,
  serverError,
  onSubmitDto,
}: ComplexTaskFormProps) {
  const [tagInput, setTagInput] = useState('');

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues,
  });

  const {
    fields: tagFields,
    append: appendTag,
    remove: removeTag,
  } = useFieldArray({ control, name: 'tags' });

  const {
    fields: metaFields,
    append: appendMeta,
    remove: removeMeta,
  } = useFieldArray({ control, name: 'customMetadata' });

  const handleAddTag = () => {
    const clean = tagInput.trim();
    if (!clean) return;
    if (tagFields.some((t) => t.value.toLowerCase() === clean.toLowerCase())) {
      setTagInput('');
      return;
    }
    appendTag({ value: clean });
    setTagInput('');
  };

  const onValidSubmit = (values: TaskFormValues) => {
    onSubmitDto(mapFormToCreateDto(values));
  };

  return (
    <form
      onSubmit={handleSubmit(onValidSubmit)}
      className="space-y-6 rounded-2xl border border-surface-border bg-surface-card p-6 shadow-xs"
    >
      {/* Основные поля */}
      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Название задачи *
          </label>
          <input
            type="text"
            {...register('title')}
            placeholder="Например: Настроить CDC репликацию в аналитике"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
          />
          {errors.title && (
            <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Подробное описание (используется для векторного поиска)
          </label>
          <textarea
            rows={3}
            {...register('description')}
            placeholder="Опишите контекст, критерии приемки или технические детали..."
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
          />
          {errors.description && (
            <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Приоритет (metadata.priority)
            </label>
            <select
              {...register('priority')}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
            >
              <option value="low">Low (Низкий)</option>
              <option value="medium">Medium (Средний)</option>
              <option value="high">High (Высокий)</option>
              <option value="critical">Critical (Критичный)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Дедлайн (для расчёта overdue_count в MV)
            </label>
            <input
              type="date"
              {...register('dueDate')}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-500"
            />
          </div>
        </div>
      </div>

      {/* Секция тегов */}
      <div className="space-y-2.5 border-t border-slate-100 pt-4">
        <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
          <Tag className="h-3.5 w-3.5 text-brand-600" />
          Теги (metadata.tags)
        </label>

        <div className="flex gap-2">
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddTag();
              }
            }}
            placeholder="Введите тег и нажмите Enter..."
            className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-brand-500"
          />
          <button
            type="button"
            onClick={handleAddTag}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Добавить
          </button>
        </div>

        {tagFields.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {tagFields.map((field, index) => (
              <span
                key={field.id}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700"
              >
                #{field.value}
                <button
                  type="button"
                  onClick={() => removeTag(index)}
                  className="text-brand-500 hover:text-brand-800 cursor-pointer"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
        {errors.tags && (
          <p className="text-xs text-red-600">{errors.tags.message}</p>
        )}
      </div>

      {/* Секция произвольных JSONB-метаданных */}
      <div className="space-y-3 border-t border-slate-100 pt-4">
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
            <Database className="h-3.5 w-3.5 text-brand-600" />
            Произвольные JSONB-атрибуты
          </label>
          <button
            type="button"
            onClick={() => appendMeta({ key: '', value: '' })}
            className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Добавить пару ключ-значение
          </button>
        </div>

        {metaFields.length === 0 ? (
          <p className="text-xs text-slate-400">
            Дополнительные поля не заданы (например: sprint, environment, storyPoints).
          </p>
        ) : (
          <div className="space-y-2">
            {metaFields.map((field, index) => (
              <div key={field.id} className="flex items-start gap-2">
                <div className="flex-1">
                  <input
                    {...register(`customMetadata.${index}.key`)}
                    placeholder="Ключ (напр. sprint)"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-xs outline-none focus:border-brand-500"
                  />
                  {errors.customMetadata?.[index]?.key && (
                    <p className="mt-0.5 text-[11px] text-red-600">
                      {errors.customMetadata[index]?.key?.message}
                    </p>
                  )}
                </div>

                <div className="flex-1">
                  <input
                    {...register(`customMetadata.${index}.value`)}
                    placeholder="Значение (напр. Q4-W12)"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-xs outline-none focus:border-brand-500"
                  />
                  {errors.customMetadata?.[index]?.value && (
                    <p className="mt-0.5 text-[11px] text-red-600">
                      {errors.customMetadata[index]?.value?.message}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => removeMeta(index)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Вывод ошибок сервера (в т.ч. 409 OPTIMISTIC_LOCK_CONFLICT) */}
      {serverError && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <div>
            <p className="font-semibold">Ошибка сохранения</p>
            <p className="mt-0.5">{serverError.message}</p>
          </div>
        </div>
      )}

      {/* Кнопка отправки */}
      <div className="flex justify-end border-t border-slate-100 pt-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-brand-700 disabled:opacity-50 cursor-pointer"
        >
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Создать сложную задачу
        </button>
      </div>
    </form>
  );
}
