import { useState, type SubmitEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Sparkles, Loader2, Wand2, X } from 'lucide-react';
import { taskApi, taskKeys } from '@/entities/task/api/taskApi';

export function AiBreakdownWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [goal, setGoal] = useState('');
  const queryClient = useQueryClient();

  const breakdownMutation = useMutation({
    mutationFn: (goalText: string) => taskApi.aiBreakdown(goalText),
    onSuccess: () => {
      setGoal('');
      setIsOpen(false);
      // Подстраховка, если WebSocket-событие пришло раньше или с другим именем
      queryClient.invalidateQueries({ queryKey: taskKeys.list() });
    },
  });

  const handleSubmit = (e: SubmitEvent) => {
    e.preventDefault();
    const trimmed = goal.trim();
    if (!trimmed) return;
    breakdownMutation.mutate(trimmed);
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-brand-500/30 bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-700 transition hover:bg-brand-100 cursor-pointer"
      >
        <Sparkles className="h-3.5 w-3.5" />
        AI-декомпозиция задачи
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-brand-500/30 bg-brand-50/40 p-4 shadow-2xs space-y-3"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-brand-900">
          <Wand2 className="h-4 w-4 text-brand-600" />
          AI-декомпозиция цели (AiService + Zod + WebSocket)
        </div>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="rounded p-1 text-slate-400 hover:bg-white hover:text-slate-600 cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          placeholder="Опишите большую цель (например: Запустить MVP сервиса доставки за 2 недели)..."
          autoFocus
          className="flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
          required
        />
        <button
          type="submit"
          disabled={breakdownMutation.isPending || !goal.trim()}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-brand-700 disabled:opacity-50 cursor-pointer"
        >
          {breakdownMutation.isPending ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Генерация подзадач...
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5" />
              Разбить на задачи
            </>
          )}
        </button>
      </div>

      {breakdownMutation.isError && (
        <p className="text-xs text-red-600">
          Ошибка AI-декомпозиции: {breakdownMutation.error.message}
        </p>
      )}
    </form>
  );
}
