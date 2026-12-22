import type { Category } from '@/entities/category';
import type { MonthlyCategoryTotal } from '@/entities/statistics';
import { MONTH_SHADES } from '@/shared/config/chart';
import { formatMoney } from '@/shared/lib/format';
import { formatMonth, monthsUpTo } from '@/shared/lib/month';
import { Card } from '@/shared/ui/card';
import { DataTable } from '@/shared/ui/data-table';
import { ComparisonBars, type ComparisonRow } from './comparison-bars';

interface Props {
  month: string;
  /** Категорії витрат у порядку показу. */
  categories: Category[];
  totals: MonthlyCategoryTotal[];
}

export function CategoryComparison({ month, categories, totals }: Props) {
  const months = monthsUpTo(month, MONTH_SHADES.length);
  const totalOf = (category: Category, target: string) =>
    totals.find((row) => row.month === target && row.category_id === category.id)?.total ?? 0;

  const data = categories.map(
    (category): ComparisonRow => ({
      category: category.name,
      ...Object.fromEntries(months.map((target) => [target, totalOf(category, target)])),
    }),
  );

  return (
    <Card
      title="Categories by month"
      description="The darker the shade, the more recent the month"
    >
      <ComparisonBars data={data} months={months} />
      <div className="mt-4">
        <DataTable
          columns={['Category', ...months.map(formatMonth)]}
          rows={categories.map((category) => ({
            label: category.name,
            values: months.map((target) => formatMoney(totalOf(category, target))),
          }))}
        />
      </div>
    </Card>
  );
}
