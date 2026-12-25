import { useMemo, type ReactNode } from 'react';
import { CheckCircle2, Circle, Sparkles, Tag } from 'lucide-react';
import type { Task } from '../model/types';
import { TaskCardContext, useTaskCardContext } from './taskCardContext';

export interface TaskCardProps {
  task: Task;
  isHighlighted?: boolean;
  className?: string;
  children: ReactNode;
}

export function TaskCardRoot({
  task,
  isHighlighted = false,
  className = '',
  children,
}: TaskCardProps) {
  const isCompleted =
    task.status === 'COMPLETED';

  const contextValue = useMemo(
    () => ({
      task,
      isCompleted,
      isHighlighted,
    }),
    [task, isCompleted, isHighlighted],
  );

  return (
    <TaskCardContext.Provider value={contextValue}>
      <article
        data-task-id={task.id}
        data-completed={isCompleted}
        className={[
          'group relative flex flex-col gap-3 rounded-xl border p-4 transition-all',
          isCompleted
            ? 'border-slate-200 bg-slate-50/80 text-slate-600'
            : 'border-slate-200 bg-white text-slate-900 shadow-xs hover:border-indigo-300 hover:shadow-sm',
          isHighlighted ? 'ring-2 ring-indigo-500/40' : '',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {children}
      </article>
    </TaskCardContext.Provider>
  );
}

export interface TaskCardHeaderProps {
  titleSlot?: ReactNode;
  rightSlot?: ReactNode;
  showVersion?: boolean;
}

export function TaskCardHeader({
  titleSlot,
  rightSlot,
  showVersion = true,
}: TaskCardHeaderProps) {
  const { task, isCompleted } = useTaskCardContext();

  return (
    <header className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-2.5">
        <span className="mt-0.5 shrink-0 text-slate-400">
          {isCompleted ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          ) : (
            <Circle className="h-5 w-5 text-indigo-500" />
          )}
        </span>

        <div className="min-w-0">
          <h3
            className={[
              'truncate text-base font-semibold leading-snug',
              isCompleted ? 'line-through text-slate-500' : 'text-slate-900',
            ].join(' ')}
          >
            {titleSlot ?? task.title}
          </h3>

          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>Автор: {task.authorId}</span>
            {showVersion && (
              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-600">
                v{task.version}
              </span>
            )}
          </div>
        </div>
      </div>

      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </header>
  );
}

export interface TaskCardDescriptionProps {
  clampLines?: 2 | 3 | 4;
}

export function TaskCardDescription({ clampLines = 2 }: TaskCardDescriptionProps) {
  const { task } = useTaskCardContext();

  if (!task.description) {
    return null;
  }

  const clampClass = {
    2: 'line-clamp-2',
    3: 'line-clamp-3',
    4: 'line-clamp-4',
  }[clampLines];

  return (
    <p className={`text-sm leading-relaxed text-slate-600 ${clampClass}`}>
      {task.description}
    </p>
  );
}

export interface TaskCardTagsProps {
  extraTags?: string[];
  showMetadataEntries?: boolean;
}

export function TaskCardTags({
  extraTags = [],
  showMetadataEntries = false,
}: TaskCardTagsProps) {
  const { task } = useTaskCardContext();

  const metadata = task.metadata as Record<string, unknown> | undefined;
  const metaTags = Array.isArray(metadata?.tags)
    ? metadata.tags.filter((item): item is string => typeof item === 'string')
    : [];

  const allTags = Array.from(new Set([...metaTags, ...extraTags]));

  const customEntries =
    showMetadataEntries && metadata
      ? Object.entries(metadata).filter(
          ([key, value]) =>
            key !== 'tags' &&
            (typeof value === 'string' ||
              typeof value === 'number' ||
              typeof value === 'boolean'),
        )
      : [];

  if (allTags.length === 0 && customEntries.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {allTags.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700"
        >
          <Tag className="h-3 w-3" />
          {tag}
        </span>
      ))}

      {customEntries.map(([key, value]) => (
        <span
          key={key}
          className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-slate-600"
        >
          {key}: {String(value)}
        </span>
      ))}
    </div>
  );
}

export interface TaskCardAiActionsProps {
  onTriggerBreakdown?: (task: Task) => void;
  isLoading?: boolean;
  children?: ReactNode;
}

export function TaskCardAiActions({
  onTriggerBreakdown,
  isLoading = false,
  children,
}: TaskCardAiActionsProps) {
  const { task, isCompleted } = useTaskCardContext();

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-violet-100 bg-violet-50/60 px-3 py-2">
      <div className="flex items-center gap-1.5 text-xs font-medium text-violet-800">
        <Sparkles className="h-3.5 w-3.5 text-violet-600" />
        <span>AI-инструменты</span>
      </div>

      <div className="flex items-center gap-2">
        {onTriggerBreakdown && (
          <button
            type="button"
            disabled={isCompleted || isLoading}
            onClick={() => onTriggerBreakdown(task)}
            className="inline-flex items-center gap-1.5 rounded-md bg-violet-600 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Sparkles className="h-3 w-3" />
            {isLoading ? 'Декомпозиция...' : 'Разбить на подзадачи'}
          </button>
        )}
        {children}
      </div>
    </div>
  );
}

export interface TaskCardFooterProps {
  children: ReactNode;
}

export function TaskCardFooter({ children }: TaskCardFooterProps) {
  return (
    <footer className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
      {children}
    </footer>
  );
}
