import { Search, Sparkles, RotateCcw } from 'lucide-react';
import {
  useTaskFilterStore,
  type StatusFilter,
} from '../model/useTaskFilterStore';

const STATUS_OPTIONS: { label: string; value: StatusFilter }[] = [
  { label: 'Все', value: 'ALL' },
  { label: 'Открытые', value: 'PENDING' },
  { label: 'Завершённые', value: 'COMPLETED' },
];

export function TaskFilterBar() {
  const {
    searchQuery,
    statusFilter,
    onlyMine,
    searchMode,
    setSearchQuery,
    setStatusFilter,
    setOnlyMine,
    setSearchMode,
    resetFilters,
  } = useTaskFilterStore();

  const hasActiveFilters =
    searchQuery !== '' || statusFilter !== 'ALL' || onlyMine || searchMode !== 'local';

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-surface-border bg-surface-card p-3.5 shadow-2xs sm:flex-row sm:items-center">
      {/* Поле поиска */}
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={
            searchMode === 'semantic'
              ? 'Умный поиск по смыслу (pgvector, от 3 символов)...'
              : 'Поиск по названию и описанию...'
          }
          className="w-full rounded-lg border border-slate-200 py-1.5 pl-9 pr-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
        />
      </div>

      {/* Переключатель режима: обычный / AI pgvector */}
      <button
        type="button"
        onClick={() =>
          setSearchMode(searchMode === 'local' ? 'semantic' : 'local')
        }
        title="Переключить между локальным фильтром и семантическим поиском pgvector"
        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
          searchMode === 'semantic'
            ? 'border-brand-500 bg-brand-50 text-brand-700'
            : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
        }`}
      >
        <Sparkles className="h-3.5 w-3.5" />
        {searchMode === 'semantic' ? 'AI Поиск' : 'Обычный'}
      </button>

      {/* Фильтр по статусу */}
      <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs">
        {STATUS_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setStatusFilter(opt.value)}
            className={`rounded-md px-2.5 py-1 font-medium transition cursor-pointer ${
              statusFilter === opt.value
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Чекбокс "Только мои" */}
      <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={onlyMine}
          onChange={(e) => setOnlyMine(e.target.checked)}
          className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
        />
        Только мои
      </label>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={resetFilters}
          title="Сбросить фильтры"
          className="inline-flex items-center justify-center rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
