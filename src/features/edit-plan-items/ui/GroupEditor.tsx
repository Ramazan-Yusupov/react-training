import { useState } from 'react';
import { usePlanStore } from '@/entities/plan';
import type { EditScope, PlanGroup } from '@/entities/plan';
import { Button, Checkbox, IconButton, Input, Modal } from '@/shared/ui';
import { FaPen, FaPlus, FaTrash } from 'react-icons/fa6';

type EditorMode = 'add' | 'edit' | 'delete' | null;

interface GroupEditorProps {
  day: number;
  group?: PlanGroup;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideTrigger?: boolean;
}

export function GroupEditor({
  day,
  group,
  open,
  onOpenChange,
  hideTrigger = false,
}: GroupEditorProps) {
  const addGroup = usePlanStore((state) => state.addGroup);
  const updateGroup = usePlanStore((state) => state.updateGroup);
  const deleteGroup = usePlanStore((state) => state.deleteGroup);

  const [mode, setMode] = useState<EditorMode>(null);
  const [title, setTitle] = useState(group?.title ?? '');
  const [checklist, setChecklist] = useState(group?.checklist ?? false);
  const titleField = (
    <Input label="Название карточки" placeholder="Например, Учёба" value={title}
      onChange={event => setTitle(event.target.value)} autoFocus maxLength={40} />
  );
  const checklistField = (
    <Checkbox label="Чек-лист" description="Показывать число выполненных задач в карточке"
      checked={checklist} onChange={event => setChecklist(event.target.checked)} />
  );

  const isAddOpen = open ?? mode === 'add';

  const close = () => {
    setMode(null);
    setTitle(group?.title ?? '');
    setChecklist(group?.checklist ?? false);
    onOpenChange?.(false);
  };

  const handleAdd = (scope: EditScope) => {
    if (!title.trim()) return;

    addGroup(day, title, scope, checklist);
    setTitle('');
    close();
  };

  const handleUpdate = (scope: EditScope) => {
    if (!group || !title.trim()) return;

    updateGroup(day, group.id, title, scope, checklist === Boolean(group.checklist) ? undefined : checklist);
    close();
  };

  const handleDelete = (scope: EditScope) => {
    if (!group) return;

    deleteGroup(day, group.id, scope);
    close();
  };

  if (!group) {
    return (
      <>
        {!hideTrigger && (
          <Button size="sm" variant="outline" icon={<FaPlus />} onClick={() => setMode('add')}>
            Добавить карточку
          </Button>
        )}

        <Modal open={isAddOpen} onClose={close} title="Новая карточка" size="md">
          {titleField}

          {checklistField}
          <p className="text-sm text-gray-400">Выбери, где будет отображаться карточка.</p>

          <div className="flex flex-col gap-2">
            <Button
              variant="primary"
              fullWidth
              disabled={!title.trim()}
              onClick={() => handleAdd('day')}
            >
              Только выбранный день
            </Button>

            <Button
              variant="outline"
              fullWidth
              disabled={!title.trim()}
              onClick={() => handleAdd('all')}
            >
              С сегодняшнего дня до конца года
            </Button>

            <Button variant="ghost" fullWidth onClick={close}>
              Отмена
            </Button>
          </div>
        </Modal>
      </>
    );
  }

  return (
    <>
      <div className="flex shrink-0 items-center gap-1">
        <IconButton
          size="sm"
          variant="ghost"
          ariaLabel={`Редактировать карточку ${group.title}`}
          icon={<FaPen />}
          onClick={() => {
            setTitle(group.title);
            setChecklist(group.checklist ?? false);
            setMode('edit');
          }}
        />

        <IconButton
          size="sm"
          variant="dangerGhost"
          ariaLabel={`Удалить карточку ${group.title}`}
          icon={<FaTrash />}
          onClick={() => setMode('delete')}
        />
      </div>

      <Modal open={mode === 'edit'} onClose={close} title="Редактировать карточку">
        <Input
          label="Новое название"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={40}
          autoFocus
        />

        {checklistField}
        <p className="text-sm text-gray-400">Где применить изменения?</p>

        <div className="flex flex-col gap-2">
          <Button
            variant="primary"
            fullWidth
            disabled={!title.trim()}
            onClick={() => handleUpdate('day')}
          >
            Только выбранный день
          </Button>

          <Button
            variant="outline"
            fullWidth
            disabled={!title.trim()}
            onClick={() => handleUpdate('all')}
          >
            С сегодняшнего дня до конца года
          </Button>

          <Button variant="ghost" fullWidth onClick={close}>
            Отмена
          </Button>
        </div>
      </Modal>

      <Modal open={mode === 'delete'} onClose={close} title="Удалить карточку?">
        <p className="text-sm text-gray-300">
          Карточка «{group.title}» и её задачи будут удалены из выбранной области.
        </p>

        <div className="flex flex-col gap-2">
          <Button variant="danger" fullWidth onClick={() => handleDelete('day')}>
            Только выбранный день
          </Button>

          <Button variant="dangerOutline" fullWidth onClick={() => handleDelete('all')}>
            С сегодняшнего дня до конца года
          </Button>

          <Button variant="ghost" fullWidth onClick={close}>
            Отмена
          </Button>
        </div>
      </Modal>
    </>
  );
}
