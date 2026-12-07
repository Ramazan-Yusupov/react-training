import { useToday } from '@/shared/lib/useToday';
import { usePlanStore, xpConfig } from '@/entities/plan';
import {
  getCurrentDay,
  getProfileLevel,
  getStreak,
  totalXp,
  useProgressStore,
} from '@/entities/progress';
import { useMemo } from 'react';

/** XP, уровень и серия на основе пользовательского плана. */
export function useXpSummary() {
  const template = usePlanStore((state) => state.template);
  const dayOverrides = usePlanStore((state) => state.dayOverrides);

  const completed = useProgressStore((state) => state.completed);
  const quantities = useProgressStore((state) => state.quantities);
  const microBreaks = useProgressStore((state) => state.microBreaks);
  const today = useToday();
  const origin = usePlanStore(s => s.calendarStartDate);
  const startDate = useProgressStore((state) => state.startDate);

  return useMemo(() => {
    const days = template.days.map((item) => dayOverrides[String(item.day)] ?? item);

    const snapshot = { completed, quantities, microBreaks };

    const xp = totalXp(days, snapshot, xpConfig);
    const level = getProfileLevel(xp);

    const currentDay = getCurrentDay(origin ?? startDate, today, template.days.length).day;

    const streak = getStreak(days, snapshot, currentDay);

    return {
      xp,
      level,
      streak,
    };
  }, [template.days, dayOverrides, completed, quantities, microBreaks, startDate, origin, today]);
}
