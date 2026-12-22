'use client';

import { useState } from 'react';
import type { Category } from '@/entities/category';
import { getMonthlyTotals, type MonthlyCategoryTotal } from '@/entities/statistics';
import { CATEGORY_COLORS, FALLBACK_COLOR } from '@/shared/config/chart';
import { useMoney } from '@/shared/currency/context';
import { sumMoney } from '@/shared/lib/format';
import { formatMonth } from '@/shared/lib/month';
import { Card } from '@/shared/ui/card';
import { useMonthData } from '../model/use-month-data';
import { CategoryPie } from './category-pie';
import { MonthSelect } from './month-select';

const loadTotals = (month: string) => getMonthlyTotals(month, 1);

interface Props {
  month: string;
  /** Категорії витрат. Колір залежить від місця в цьому списку. */
  categories: Category[];
  initialTotals: Record<string, MonthlyCategoryTotal[]>;
}

export function CategoryExpenses({ month, categories, initialTotals }: Props) {
  const { formatMoney } = useMoney();
  const [selected, setSelected] = useState(month);
  const { data, hasError } = useMonthData([selected], initialTotals, loadTotals);

  const rows = data[selected];
  const slices = categories
    .map((category, index) => ({
      name: category.name,
      value: rows?.find((row) => row.category_id === category.id)?.total ?? 0,
      fill: CATEGORY_COLORS[index] ?? FALLBACK_COLOR,
    }))
    .filter((slice) => slice.value > 0)
    .sort((a, b) => b.value - a.value);
  const total = sumMoney(slices.map((slice) => slice.value));

  return (
    <Card
      title="Expenses by category"
      description={rows ? `Total: ${formatMoney(total)}` : 'Total: …'}
    >
      <div className="mb-4">
        <MonthSelect label="Month" value={selected} onChange={setSelected} include={[month]} />
      </div>
      {hasError ? (
        <p role="alert" className="text-sm text-rose-700">
          Could not load {formatMonth(selected)}. Please choose it again.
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
