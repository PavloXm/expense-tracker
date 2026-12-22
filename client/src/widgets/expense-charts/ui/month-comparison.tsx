'use client';

import { useState } from 'react';
import { getDailyExpenses, type DailyTotal } from '@/entities/statistics';
import { useMoney } from '@/shared/currency/context';
import { formatMonth } from '@/shared/lib/month';
import { Card } from '@/shared/ui/card';
import { compareCumulative } from '../model/cumulative';
import { useMonthData } from '../model/use-month-data';
import { CumulativeLine } from './cumulative-line';
import { MonthSelect } from './month-select';

interface Props {
  month: string;
  previousMonth: string;
  initialDays: Record<string, DailyTotal[]>;
}

export function MonthComparison({ month, previousMonth, initialDays }: Props) {
  const { convert } = useMoney();
  const [first, setFirst] = useState(month);
  const [second, setSecond] = useState(previousMonth);
  const { data, hasError } = useMonthData([first, second], initialDays, getDailyExpenses);

  const emptyMonths = [first, second].filter((target) => data[target]?.length === 0);

  return (
    <Card title="Compare months" description="Running total of expenses by day">
      <div className="mb-4 grid grid-cols-2 gap-4">
        <MonthSelect
          label="Month"
          value={first}
          onChange={setFirst}
          include={[month, previousMonth]}
          disabledMonth={second}
        />
        <MonthSelect
          label="Compare with"
          value={second}
          onChange={setSecond}
          include={[month, previousMonth]}
          disabledMonth={first}
        />
      </div>
      <CumulativeLine
        data={compareCumulative(
          { month: first, days: data[first] ?? [] },
          { month: second, days: data[second] ?? [] },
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
      {hasError && (
        <p role="alert" className="mt-2 text-sm text-rose-700">
          Could not load the chosen months. Please choose them again.
        </p>
      )}
    </Card>
  );
}
