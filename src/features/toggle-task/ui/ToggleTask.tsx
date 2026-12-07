import { type PlanTask, TaskRow } from '@/entities/plan';
import { isTaskComplete, taskQuantity, useProgressStore } from '@/entities/progress';
import { toast } from '@/shared/ui';

interface ToggleTaskProps {
  task: PlanTask;
  time?: string;
}

export function ToggleTask({ task, time }: ToggleTaskProps) {
  const checked = useProgressStore((state) => isTaskComplete(task, state));
  const count = useProgressStore((state) => taskQuantity(task, state));
  const setQuantity = useProgressStore((state) => state.setQuantity);
  const toggleTask = useProgressStore((state) => state.toggleTask);

  const handleToggle = () => {
    if (task.target) {
      setQuantity(task.id, checked ? 0 : task.target, task.target);
      return;
    }
    const isDone = toggleTask(task.id);

    if (isDone) {
      toast.success(`+${task.xp} XP: ${task.title}`);
    } else {
      toast.info(`Отметка снята: −${task.xp} XP`);
    }
  };

  return (
    <>
      <TaskRow task={task} checked={checked} onToggle={handleToggle} time={time} />
      {task.target && (
        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
          <button type="button" className="size-7 rounded border border-gray-600 disabled:opacity-40"
            aria-label={`Уменьшить результат: ${task.title}`} disabled={count === 0}
            onClick={() => setQuantity(task.id, count - 1, task.target!)}>−</button>
          <span className="wrap-anywhere tabular-nums">{count} из {task.target}</span>
          <button type="button" className="size-7 rounded border border-gray-600 disabled:opacity-40"
            aria-label={`Увеличить результат: ${task.title}`} disabled={checked}
            onClick={() => setQuantity(task.id, count + 1, task.target!)}>+</button>
        </div>
      )}
    </>
  );
}
