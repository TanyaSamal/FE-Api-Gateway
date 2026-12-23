import { Link, useNavigate } from '@tanstack/react-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { taskApi, taskKeys } from '@/entities/task/api/taskApi';
import type { CreateTaskDto } from '@/entities/task/model/types';
import { ComplexTaskForm } from '@/features/task-form/ui/ComplexTaskForm';
import { mapTaskToFormValues } from '@/features/task-form/model/taskFormSchema';

export function TaskEditorPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (dto: CreateTaskDto) => taskApi.createTask(dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.list() });
      navigate({ to: '/' });
    },
  });


  return (
    <div className="space-y-4">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Назад к списку задач
      </Link>

      <ComplexTaskForm
        defaultValues={mapTaskToFormValues()}
        isSubmitting={createMutation.isPending}
        serverError={createMutation.error}
        onSubmitDto={(dto) => createMutation.mutate(dto)}
      />
    </div>
  );
}
