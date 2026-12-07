import { diffDays } from '@/shared/lib/date';
import type { PlanDay } from './planSchema';
import type { PlanSetState, PlanGetState } from './planStore.types';

export function createPlanDayActions(set: PlanSetState, get: PlanGetState) {
  return {
    ensureCalendar: (activityStart: string, today: string) => {
      const state = get();
      const origin = state.calendarStartDate ?? activityStart.slice(0, 4) + '-01-01';
      const offset = state.calendarStartDate ? 0 : diffDays(origin, activityStart);
      const yearEnd = diffDays(origin, today.slice(0, 4) + '-12-31') + 1;
      if (state.calendarStartDate && state.template.days.length >= yearEnd) return;
      const byDay = new Map(state.template.days.map(day => [day.day + offset, day]));
      const length = Math.max(yearEnd, ...byDay.keys());
      const days = Array.from({ length }, (_, i): PlanDay => {
        const day = i + 1;
        const previous = byDay.get(day);
        return previous ? { ...previous, day } : { day, tasks: [], groups: [], widgets: [] };
      });
      const dayOverrides = Object.fromEntries(Object.values(state.dayOverrides).map(item => {
        const day = item.day + offset;
        return [day, { ...item, day }];
      }));
      set({ calendarStartDate: origin, template: { ...state.template, days }, dayOverrides });
    },

    updatePlanInfo: (title: string, description: string) => {
      const normalizedTitle = title.trim();
      if (!normalizedTitle) return;

      set((state) => ({
        template: {
          ...state.template,
          title: normalizedTitle,
          description: description.trim(),
        },
      }));
    },
  };
}
