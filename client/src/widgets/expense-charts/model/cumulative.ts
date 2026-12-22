import type { DailyTotal } from '@/entities/statistics';
import { sumMoney } from '@/shared/lib/format';
import { currentMonth, daysInMonth } from '@/shared/lib/month';

interface MonthDays {
  month: string;
  days: DailyTotal[];
}

/** Витрати з початку місяця станом на кожен день. */
function runningTotals({ month, days }: MonthDays) {
  if (days.length === 0) return [];
  const totals = new Map(days.map(({ day, total }) => [Number(day.slice(8)), total]));
  // Незавершений місяць обриваємо на останній витраті, щоб лінія не йшла в майбутнє.
  const lastDay = month < currentMonth() ? daysInMonth(month) : Math.max(0, ...totals.keys());
  let sum = 0;
  return Array.from({ length: lastDay }, (_, index) => {
    sum = sumMoney([sum, totals.get(index + 1) ?? 0]);
    return sum;
  });
}

export function compareCumulative(current: MonthDays, previous: MonthDays) {
  const currentTotals = runningTotals(current);
  const previousTotals = runningTotals(previous);
  const length = Math.max(daysInMonth(current.month), daysInMonth(previous.month));
  return Array.from({ length }, (_, index) => ({
    day: index + 1,
    current: currentTotals[index],
    previous: previousTotals[index],
  }));
}
