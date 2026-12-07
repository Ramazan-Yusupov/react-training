import { useEffect } from 'react';
import { useToday } from '@/shared/lib/useToday';
import { diffDays } from '@/shared/lib/date';
import { useProgressStore } from '@/entities/progress';
import { usePlanStore } from '@/entities/plan';
import { Navigation } from '@/widgets/navigation';
import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { PageSkeleton } from './PageSkeleton';

export function AppLayout() {
  const today = useToday();
  const start = useProgressStore(s => s.startDate);
  const origin = usePlanStore(s => s.calendarStartDate);
  const length = usePlanStore(s => s.template.days.length);
  const breaksOrigin = useProgressStore(s => s.microBreaksOrigin);
  useEffect(() => {
    usePlanStore.getState().ensureCalendar(start, today);
    const target = usePlanStore.getState().calendarStartDate!;
    const progress = useProgressStore.getState();
    if (progress.microBreaksOrigin !== target) {
      const offset = diffDays(target, progress.microBreaksOrigin ?? start);
      const microBreaks = Object.fromEntries(Object.entries(progress.microBreaks).map(([key, count]) => [Number(key) + offset, count]));
      useProgressStore.setState({ microBreaksOrigin: target, microBreaks });
    }
  }, [start, today, origin, length, breaksOrigin]);
  return (
    <>
      <Navigation />

      <main className="mx-auto w-full max-w-6xl min-w-0 px-3 pb-28 pt-20 sm:px-4 md:pb-10 md:pt-24">
        <Suspense fallback={<PageSkeleton />}>
          <Outlet />
        </Suspense>
      </main>
    </>
  );
}
