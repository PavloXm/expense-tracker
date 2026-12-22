'use client';

import { useState } from 'react';
import { getDailyExpenses, type DailyTotal } from '@/entities/statistics';
import { currentMonth, formatMonth, formatMonthShort, monthsUpTo } from '@/shared/lib/month';
import { Card } from '@/shared/ui/card';
import { Field, Select } from '@/shared/ui/field';
import { compareCumulative } from '../model/cumulative';
import { CumulativeLine } from './cumulative-line';

const MONTHS_TO_CHOOSE = 24;

interface Props {
  month: string;
  previousMonth: string;
  days: DailyTotal[];
  previousDays: DailyTotal[];
}

export function MonthComparison({ month, previousMonth, days, previousDays }: Props) {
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
  const latest = month > currentMonth() ? month : currentMonth();
  const options = [...new Set([...monthsUpTo(latest, MONTHS_TO_CHOOSE), month, previousMonth])]
    .sort()
    .reverse();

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

  const renderSelect = (
    label: string,
    value: string,
    other: string,
    select: (month: string) => void,
  ) => (
    <Field label={label}>
      <Select value={value} onChange={(event) => void choose(event.target.value, select)}>
        {options.map((option) => (
          <option key={option} value={option} disabled={option === other}>
            {formatMonthShort(option)} {option.slice(0, 4)}
          </option>
        ))}
      </Select>
    </Field>
  );

  return (
    <Card title="Compare months" description="Running total of expenses by day">
      <div className="mb-4 grid grid-cols-2 gap-4">
        {renderSelect('Month', first, second, setFirst)}
        {renderSelect('Compare with', second, first, setSecond)}
      </div>
      <CumulativeLine
        data={compareCumulative(
          { month: first, days: daysByMonth[first] ?? [] },
          { month: second, days: daysByMonth[second] ?? [] },
        )}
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
