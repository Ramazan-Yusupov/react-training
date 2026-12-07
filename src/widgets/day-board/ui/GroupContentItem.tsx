import type { PlanGroup, PlanTask } from '@/entities/plan';
import { CanvasBlock } from './CanvasBlock';
import { ComponentCard, usePlanStore } from '@/entities/plan';

import { GroupEditor, TaskEditor } from '@/features/edit-plan-items';
import { TaskItem } from './TaskItem';
import { ChecklistCount } from './ChecklistCount';

interface GroupContentItemProps {
  day: number;
  group: PlanGroup;
  tasks: PlanTask[];
}

export function GroupContentItem({ day, group, tasks }: GroupContentItemProps) {
  const updateLayout = usePlanStore(state => state.updateGroupLayout);
  const layout = group.layout;
  return (
    <ComponentCard layout={layout} title={
        <h3 className="min-w-0 truncate font-medium text-slate-200" title={group.title}>
          {group.title}
        </h3>
      } actions={
        <div className="flex shrink-0 items-center gap-1">
          {group.checklist && <ChecklistCount tasks={tasks} />}
          <GroupEditor day={day} group={group} />
        </div>
      } blocks={layout?.blocks.map(block => <div key={block.id} className="min-w-0 wrap-anywhere">
        <CanvasBlock day={day} block={block} change={next => updateLayout(day, group.id, {
          ...layout, blocks: layout.blocks.map(item => item.id === next.id ? next : item),
        })} />
      </div>)} tasks={tasks.map(task => <TaskItem key={task.id} task={task} day={day} />)}
      add={layout?.showTasks !== false && <TaskEditor day={day} groupId={group.id} />} />
  );
}
