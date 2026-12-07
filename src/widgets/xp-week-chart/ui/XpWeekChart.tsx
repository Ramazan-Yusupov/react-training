import { addDays, formatDayMonth } from '@/shared/lib/date';
import { usePlanStore, xpConfig } from '@/entities/plan';
import { dayXp, useProgressStore } from '@/entities/progress';
import { BarChart, Card, IconButton, Typography } from '@/shared/ui';
import { useMemo } from 'react';
import { FaTrash } from 'react-icons/fa6';

interface XpWeekChartProps {
  /** Последний день в окне из 7 дней */
  title?: string;
  day: number;
  onDeleteClick?: () => void;
}

export function XpWeekChart({ day, title = 'XP по дням', onDeleteClick }: XpWeekChartProps) {
  const origin = usePlanStore(s => s.calendarStartDate);
  const start = useProgressStore(s => s.startDate);
  const template = usePlanStore((state) => state.template);
  const dayOverrides = usePlanStore((state) => state.dayOverrides);

  const completed = useProgressStore((state) => state.completed);
  const quantities = useProgressStore((state) => state.quantities);
  const microBreaks = useProgressStore((state) => state.microBreaks);

  const data = useMemo(() => {
    const snapshot = { completed, quantities, microBreaks };
    const from = Math.max(1, day - 6);

    return template.days
      .map((item) => dayOverrides[String(item.day)] ?? item)
      .filter((item) => item.day >= from && item.day <= day)
      .map((item) => ({
        label: formatDayMonth(addDays(origin ?? start, item.day - 1)),
        value: dayXp(item, snapshot, xpConfig),
      }));
  }, [template.days, dayOverrides, completed, quantities, microBreaks, day, origin, start]);

  return (
    <Card classNameMain="rounded-2xl border-2 border-dotted border-amber-600 p-2 pl-10">
      <div className="mb-2 flex items-center justify-between gap-3">
        <Typography className="min-w-0 truncate" as="h6" align="start" tone="accent" text={title} />

        {onDeleteClick && <IconButton
          size="sm"
          variant="dangerGhost"
          ariaLabel="Удалить виджет XP по дням"
          icon={<FaTrash />}
          onClick={onDeleteClick}
        />}
      </div>

      <BarChart data={data} valueLabel="XP" />
    </Card>
  );
}
