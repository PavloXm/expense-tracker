import type { Category } from '@/entities/category';
import type { DailyTotal, MonthlyCategoryTotal } from '@/entities/statistics';
import { CATEGORY_COLORS, FALLBACK_COLOR } from '@/shared/config/chart';
import { formatMoney, sumMoney } from '@/shared/lib/format';
import { addMonths, formatMonth } from '@/shared/lib/month';
import { Card } from '@/shared/ui/card';
import { DataTable } from '@/shared/ui/data-table';
import { compareCumulative } from '../model/cumulative';
import { CategoryPie } from './category-pie';
import { CumulativeLine } from './cumulative-line';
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
  const expenses = totals.filter((row) => row.month === month && row.kind === 'expense');
  const slices = categories
    .map((category, index) => ({
      name: category.name,
      value: expenses.find((row) => row.category_id === category.id)?.total ?? 0,
      fill: CATEGORY_COLORS[index] ?? FALLBACK_COLOR,
    }))
    .filter((slice) => slice.value > 0);

  const sumOf = (target: string, kind: 'income' | 'expense') =>
    sumMoney(
      totals.filter((row) => row.month === target && row.kind === kind).map((row) => row.total),
    );
  const monthTotals = months.map((target) => ({
    month: target,
    income: sumOf(target, 'income'),
    expense: sumOf(target, 'expense'),
  }));

  const previousMonth = addMonths(month, -1);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card title="Витрати за категоріями" description={formatMonth(month)}>
        {slices.length > 0 ? (
          <CategoryPie slices={slices} total={sumMoney(slices.map((slice) => slice.value))} />
        ) : (
          <p className="text-sm text-slate-600">Витрат за цей місяць немає.</p>
        )}
      </Card>
      <Card title="Витрати з початку місяця" description="Порівняння з попереднім місяцем">
        <CumulativeLine
          data={compareCumulative(
            { month, days },
            { month: previousMonth, days: previousDays },
          )}
          currentName={formatMonth(month)}
          previousName={formatMonth(previousMonth)}
        />
      </Card>
      <div className="min-w-0 lg:col-span-2">
        <Card title="Доходи й витрати" description={`Останні місяці: ${months.length}`}>
          <MonthlyBars data={monthTotals} />
          <details className="mt-2 text-sm">
            <summary className="cursor-pointer text-slate-600">Показати таблицю</summary>
            <DataTable
              columns={['Місяць', 'Доходи', 'Витрати']}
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
