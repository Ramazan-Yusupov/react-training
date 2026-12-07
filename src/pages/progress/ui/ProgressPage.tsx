import { usePlanStore, xpConfig } from '@/entities/plan';
import {
  dayXp,
  getProfileLevel,
  getStreak,
  isDayComplete,
  isTaskComplete,
  requiredProgress,
  totalXp,
  useProgressStore,
} from '@/entities/progress';
import { useSelectedDay } from '@/features/select-day';
import { addDays, formatDayMonth } from '@/shared/lib';
import {
  Badge,
  BarChart,
  Card,
  Progress,
  Typography,
} from '@/shared/ui';
import { useMemo } from 'react';

import { MonthStrip } from '@/widgets/month-strip';

export function ProgressPage() {
  const { day, setDay, currentDay } = useSelectedDay();

  const template = usePlanStore((state) => state.template);
  const dayOverrides = usePlanStore((state) => state.dayOverrides);
  const totalDays = template.days.length;

  const origin = usePlanStore(s => s.calendarStartDate);
  const startDate = useProgressStore((state) => state.startDate);
  const completed = useProgressStore((state) => state.completed);
  const quantities = useProgressStore((state) => state.quantities);
  const microBreaks = useProgressStore((state) => state.microBreaks);

  const days = useMemo(
    () => template.days.map((item) => dayOverrides[String(item.day)] ?? item),
    [template.days, dayOverrides],
  );

  const snapshot = useMemo(() => ({ completed, quantities, microBreaks }), [completed, quantities, microBreaks]);

  const total = useMemo(() => totalXp(days, snapshot, xpConfig), [days, snapshot]);

  const level = getProfileLevel(total);
  const streak = getStreak(days, snapshot, currentDay);

  const allTasks = days.flatMap((item) => item.tasks);
  const completedTasks = allTasks.filter((task) => isTaskComplete(task, snapshot)).length;

  const completedDays = days.filter((item) => isDayComplete(item, snapshot)).length;

  const selectedDay = days.find((item) => item.day === day);
  const selectedProgress = selectedDay
    ? requiredProgress(selectedDay, snapshot)
    : { done: 0, total: 0 };

  const selectedXp = selectedDay ? dayXp(selectedDay, snapshot, xpConfig) : 0;

  const selectedDate = formatDayMonth(addDays(origin ?? startDate, day - 1));

  const weeklyXp = useMemo(() => {
    const from = Math.max(1, day - 6);

    return Array.from({ length: day - from + 1 }, (_, index) => {
      const dayNumber = from + index;
      const current = days.find((item) => item.day === dayNumber);

      return {
        label: formatDayMonth(addDays(origin ?? startDate, dayNumber - 1)),
        value: current ? dayXp(current, snapshot, xpConfig) : 0,
      };
    });
  }, [day, days, snapshot, origin, startDate]);

  return (
    <div className="flex min-w-0 flex-col gap-4 sm:gap-6">
      <header className="flex min-w-0 flex-col gap-1">
        <Typography as="h2" align="start">
          Прогресс
        </Typography>

        <Typography align="start" tone="muted">
          Статистика выполнения задач и достижения
        </Typography>
      </header>

      <section className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Card title="Всего очков">
          <Typography as="h2" align="start" className="text-blue-400">
            {total.toLocaleString('ru-RU')} XP
          </Typography>

          <Typography align="start" tone="muted" className="text-xs">
            За выполненные задачи
          </Typography>
        </Card>

        <Card title="Текущий уровень">
          <div className="flex items-center gap-2">
            <Typography as="h3" align="start">
              {`${level.number} ур. · ${level.rank.title}`}
            </Typography>

            <Badge color="blue" text={`${Math.round(level.progress * 100)}%`} />
          </div>

          <Progress
            value={level.progress * 100}
            label={!level.atMax ? `До уровня ${level.number + 1}` : 'Все уровни пройдены'}
            showValue={!level.atMax}
            valueText={!level.atMax ? `${level.xpToNext} XP` : 'Максимум'}
          />
        </Card>

        <Card title="Серия дней">
          <Typography as="h2" align="start">
            {streak} {streak === 1 ? 'день' : streak >= 2 && streak <= 4 ? 'дня' : 'дней'}
          </Typography>

          <Typography align="start" tone="muted" className="text-xs">
            Подряд выполнены обязательные задачи
          </Typography>
        </Card>

        <Card title="Выполнено задач">
          <Typography as="h2" align="start">
            {completedTasks}
          </Typography>

          <Typography align="start" tone="muted" className="text-xs">
            Из {allTasks.length} задач
          </Typography>
        </Card>
      </section>

      <Card title="Общая активность">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <Typography as="h3" align="start">
              {completedDays} из {totalDays} дней
            </Typography>

            <Typography align="start" tone="muted" className="text-xs">
              Дни, в которых выполнены все обязательные задачи
            </Typography>
          </div>

          <Typography as="h3" align="start" className="text-blue-400">
            {Math.round((completedDays / totalDays) * 100)}%
          </Typography>
        </div>

        <Progress value={completedDays} max={totalDays} color="green" size="lg" />
      </Card>

      <div className="grid min-w-0 grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,1fr)]">
        <section className="flex min-w-0 flex-col gap-4 sm:gap-6">
          <Card
            title={selectedDate}
            headerRight={<Badge color="blue" text={`+${selectedXp} XP`} />}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Typography align="start" tone="muted">
                Обязательные задачи
              </Typography>

              <Typography align="start">
                {selectedProgress.done} из {selectedProgress.total}
              </Typography>
            </div>

            <Progress
              value={selectedProgress.done}
              max={selectedProgress.total || 1}
              color="green"
            />

            {selectedDay && (
              <div className="flex flex-wrap gap-2">
                <Badge
                  color={isDayComplete(selectedDay, snapshot) ? 'green' : 'gray'}
                  text={isDayComplete(selectedDay, snapshot) ? 'День выполнен' : 'В процессе'}
                />

                <Badge color="gray" text={`Всего задач: ${selectedDay.tasks.length}`} />
              </div>
            )}
          </Card>

          <Card title="XP по дням">
            <Typography align="start" tone="muted" className="text-xs">
              Очки за последние дни до выбранного дня
            </Typography>

            <BarChart data={weeklyXp} valueLabel="XP" height={220} />
          </Card>
        </section>

        <aside className="flex min-w-0 flex-col gap-4 sm:gap-6">
          <MonthStrip selected={day} onSelect={setDay} />
        </aside>
      </div>
    </div>
  );
}
