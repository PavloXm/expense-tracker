'use client';

import type { Category } from '@/entities/category';
import type { DailyTotal, MonthlyCategoryTotal } from '@/entities/statistics';
import { useMoney } from '@/shared/currency/context';
import { sumMoney } from '@/shared/lib/format';
import { addMonths, formatMonth } from '@/shared/lib/month';
import { Card } from '@/shared/ui/card';
import { DataTable } from '@/shared/ui/data-table';
import { CategoryExpenses } from './category-expenses';
import { MonthComparison } from './month-comparison';
import { MonthlyBars } from './monthly-bars';

interface Props {
  month: string;
  /** Місяці для стовпчикової діаграми, від найдавнішого. */
  months: string[];
  /** Категорії витрат. Колір залежить від місця в цьому списку. */
  categories: Category[];
  totals: MonthlyCategoryTotal[];
  days: DailyTotal[];
  previousDays: DailyTotal[];
}

export function ExpenseCharts({ month, months, categories, totals, days, previousDays }: Props) {
  const { formatMoney } = useMoney();
  const sumOf = (target: string, kind: 'income' | 'expense') =>
    sumMoney(
      totals.filter((row) => row.month === target && row.kind === kind).map((row) => row.total),
    );
  const monthTotals = months.map((target) => ({
    month: target,
    income: sumOf(target, 'income'),
    expense: sumOf(target, 'expense'),
  }));

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <CategoryExpenses
        key={`categories-${month}`}
        month={month}
        months={months}
        categories={categories}
        totals={totals}
      />
      <MonthComparison
        key={`comparison-${month}`}
        month={month}
        previousMonth={addMonths(month, -1)}
        days={days}
        previousDays={previousDays}
      />
      <div className="min-w-0 lg:col-span-2">
        <Card title="Income and expenses" description={`Last ${months.length} months`}>
          <MonthlyBars data={monthTotals} />
          <details className="mt-2 text-sm">
            <summary className="cursor-pointer text-slate-600">Show table</summary>
            <DataTable
              columns={['Month', 'Income', 'Expenses']}
              rows={monthTotals.map((row) => ({
                label: formatMonth(row.month),
                values: [formatMoney(row.income), formatMoney(row.expense)],
              }))}
            />
          </details>
        </Card>
      </div>
    </div>
  );
}
