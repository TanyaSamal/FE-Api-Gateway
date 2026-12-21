import { useState, type SubmitEvent } from 'react';
import { Plus } from 'lucide-react';
import { useCreateTask } from '../model/useCreateTask';

export function CreateTaskForm() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const { mutate, isError, error } = useCreateTask();

  const handleSubmit = (e: SubmitEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    mutate({
      title: trimmedTitle,
      description: description.trim() || undefined,
    });

    // Мгновенно очищаем форму под Optimistic Update
    setTitle('');
    setDescription('');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-surface-border bg-surface-card p-4 shadow-xs"
    >
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Название новой задачи..."
          className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
          required
        />
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Описание (необязательно)"
          className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-700 active:scale-[0.99] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Создать
        </button>
      </div>

      {isError && (
        <p className="mt-2 text-xs text-red-600">
          Ошибка создания задачи: {error.message}
        </p>
      )}
    </form>
  );
}
