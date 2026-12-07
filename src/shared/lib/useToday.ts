import { useEffect, useState } from 'react';
import { todayISO } from './date';

export function useToday() {
  const [today, setToday] = useState(todayISO);
  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    function refresh() {
      clearTimeout(timeout);
      setToday(todayISO());
      const midnight = new Date();
      midnight.setHours(24, 0, 0, 0);
      timeout = setTimeout(refresh, midnight.getTime() - Date.now());
    }
    refresh();
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      clearTimeout(timeout);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);
  return today;
}
