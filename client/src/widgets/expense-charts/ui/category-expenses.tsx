'use client';

import { useState } from 'react';
import type { Category } from '@/entities/category';
import { getMonthlyTotals, type MonthlyCategoryTotal } from '@/entities/statistics';
import { CATEGORY_COLORS, FALLBACK_COLOR } from '@/shared/config/chart';
import { useMoney } from '@/shared/currency/context';
import { sumMoney } from '@/shared/lib/format';
import { formatMonth } from '@/shared/lib/month';
import { Card } from '@/shared/ui/card';
import { CategoryPie } from './category-pie';
import { MonthSelect } from './month-select';

interface Props {
  month: string;
  /** Місяці, за які `totals` уже завантажено. */
  months: string[];
  /** Категорії витрат. Колір залежить від місця в цьому списку. */
  categories: Category[];
  totals: MonthlyCategoryTotal[];
}

export function CategoryExpenses({ month, months, categories, totals }: Props) {
  const { formatMoney } = useMoney();
  const [selected, setSelected] = useState(month);
  const [loaded, setLoaded] = useState<Record<string, MonthlyCategoryTotal[]>>({});
  const [error, setError] = useState('');

  const rows = months.includes(selected) ? totals : loaded[selected];
  const slices = categories
    .map((category, index) => ({
      name: category.name,
      value:
        rows?.find((row) => row.month === selected && row.category_id === category.id)?.total ?? 0,
      fill: CATEGORY_COLORS[index] ?? FALLBACK_COLOR,
    }))
    .filter((slice) => slice.value > 0)
    .sort((a, b) => b.value - a.value);
  const total = sumMoney(slices.map((slice) => slice.value));

  async function choose(target: string) {
    setSelected(target);
    setError('');
    if (months.includes(target)) return;
    try {
      const result = await getMonthlyTotals(target, 1);
      setLoaded((current) => ({ ...current, [target]: result }));
    } catch (cause) {
      console.error(cause);
      setError(`Could not load ${formatMonth(target)}. Please choose it again.`);
    }
  }

  return (
    <Card
      title="Expenses by category"
      description={rows ? `Total: ${formatMoney(total)}` : 'Total: …'}
    >
      <div className="mb-4">
        <MonthSelect label="Month" value={selected} onChange={choose} include={[month]} />
      </div>
      {error ? (
        <p role="alert" className="text-sm text-rose-700">
          {error}
        </p>
      ) : !rows ? (
        <p className="text-sm text-slate-600">Loading…</p>
      ) : slices.length > 0 ? (
        <CategoryPie slices={slices} total={total} />
      ) : (
        <p className="text-sm text-slate-600">No expenses in {formatMonth(selected)}.</p>
      )}
    </Card>
  );
}
