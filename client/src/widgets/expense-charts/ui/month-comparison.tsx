'use client';

import { useState } from 'react';
import { getDailyExpenses, type DailyTotal } from '@/entities/statistics';
import { useMoney } from '@/shared/currency/context';
import { formatMonth } from '@/shared/lib/month';
import { Card } from '@/shared/ui/card';
import { compareCumulative } from '../model/cumulative';
import { CumulativeLine } from './cumulative-line';
import { MonthSelect } from './month-select';

interface Props {
  month: string;
  previousMonth: string;
  days: DailyTotal[];
  previousDays: DailyTotal[];
}

export function MonthComparison({ month, previousMonth, days, previousDays }: Props) {
  const { convert } = useMoney();
  const [first, setFirst] = useState(month);
  const [second, setSecond] = useState(previousMonth);
  const [loaded, setLoaded] = useState<Record<string, DailyTotal[]>>({});
  const [error, setError] = useState('');

  // Дані відкритого й попереднього місяця беремо з props: вони оновлюються після змін.
  const daysByMonth: Record<string, DailyTotal[] | undefined> = {
    ...loaded,
    [month]: days,
    [previousMonth]: previousDays,
  };
  async function choose(target: string, select: (month: string) => void) {
    select(target);
    setError('');
    if (target === month || target === previousMonth) return;
    try {
      const result = await getDailyExpenses(target);
      setLoaded((current) => ({ ...current, [target]: result }));
    } catch (cause) {
      console.error(cause);
      setError(`Could not load ${formatMonth(target)}. Please choose it again.`);
    }
  }

  const emptyMonths = [first, second].filter((target) => daysByMonth[target]?.length === 0);

  return (
    <Card title="Compare months" description="Running total of expenses by day">
      <div className="mb-4 grid grid-cols-2 gap-4">
        <MonthSelect
          label="Month"
          value={first}
          onChange={(target) => choose(target, setFirst)}
          include={[month, previousMonth]}
          disabledMonth={second}
        />
        <MonthSelect
          label="Compare with"
          value={second}
          onChange={(target) => choose(target, setSecond)}
          include={[month, previousMonth]}
          disabledMonth={first}
        />
      </div>
      <CumulativeLine
        data={compareCumulative(
          { month: first, days: daysByMonth[first] ?? [] },
          { month: second, days: daysByMonth[second] ?? [] },
        ).map(({ day, current, previous }) => ({
          day,
          current: current === undefined ? undefined : convert(current),
          previous: previous === undefined ? undefined : convert(previous),
        }))}
        currentName={formatMonth(first)}
        previousName={formatMonth(second)}
      />
      {emptyMonths.length > 0 && (
        <p className="mt-2 text-sm text-slate-600">
          No expenses in {emptyMonths.map(formatMonth).join(' or ')}.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-2 text-sm text-rose-700">
          {error}
        </p>
      )}
    </Card>
  );
}
