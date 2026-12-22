import type { DailyTotal } from '@/entities/statistics';
import { sumMoney } from '@/shared/lib/format';
import { addDays } from '@/shared/lib/month';

const PERIOD_DAYS = 30;

export interface RecentExpenses {
  endDate: string;
  total: number;
  /** Витрати за такий самий період безпосередньо перед цим. */
  previousTotal: number;
}

/** Порівнює 30 днів, що закінчуються `endDate`, із попередніми 30 днями. */
export function getRecentExpenses(days: DailyTotal[], endDate: string): RecentExpenses {
  const sumUntil = (end: string) => {
    const start = addDays(end, 1 - PERIOD_DAYS);
    return sumMoney(days.filter(({ day }) => day >= start && day <= end).map(({ total }) => total));
  };
  return {
    endDate,
    total: sumUntil(endDate),
    previousTotal: sumUntil(addDays(endDate, -PERIOD_DAYS)),
  };
}
