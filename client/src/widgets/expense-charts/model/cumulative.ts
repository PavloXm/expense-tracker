import type { DailyTotal } from '@/entities/statistics';
import { sumMoney } from '@/shared/lib/format';
import { currentMonth, daysInMonth } from '@/shared/lib/month';

/** Витрати з початку місяця станом на кожен день. */
function runningTotals(month: string, days: DailyTotal[]) {
  const totals = new Map(days.map(({ day, total }) => [Number(day.slice(8)), total]));
  // Незавершений місяць обриваємо на останній витраті, щоб лінія не йшла в майбутнє.
  const lastDay = month < currentMonth() ? daysInMonth(month) : Math.max(0, ...totals.keys());
  let sum = 0;
  return Array.from({ length: lastDay }, (_, index) => {
    sum = sumMoney([sum, totals.get(index + 1) ?? 0]);
    return sum;
  });
}

interface MonthDays {
  month: string;
  days: DailyTotal[];
}

export function compareCumulative(current: MonthDays, previous: MonthDays) {
  const currentTotals = runningTotals(current.month, current.days);
  const previousTotals = previous.days.length
    ? runningTotals(previous.month, previous.days)
    : [];
  const length = Math.max(daysInMonth(current.month), daysInMonth(previous.month));
  return Array.from({ length }, (_, index) => ({
    day: index + 1,
    current: currentTotals[index],
    previous: previousTotals[index],
  }));
}
