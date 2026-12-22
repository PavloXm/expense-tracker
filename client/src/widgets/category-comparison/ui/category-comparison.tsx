'use client';

import type { Category } from '@/entities/category';
import type { MonthlyCategoryTotal } from '@/entities/statistics';
import { MONTH_SHADES } from '@/shared/config/chart';
import { useMoney } from '@/shared/currency/context';
import { monthsUpTo } from '@/shared/lib/month';
import { Card } from '@/shared/ui/card';
import { ComparisonBars, type ComparisonRow } from './comparison-bars';

interface Props {
  month: string;
  /** Категорії витрат у порядку показу. */
  categories: Category[];
  totals: MonthlyCategoryTotal[];
}

export function CategoryComparison({ month, categories, totals }: Props) {
  const { convert } = useMoney();
  const months = monthsUpTo(month, MONTH_SHADES.length);
  const totalOf = (category: Category, target: string) =>
    totals.find((row) => row.month === target && row.category_id === category.id)?.total ?? 0;

  const data = categories.map(
    (category): ComparisonRow => ({
      category: category.name,
      ...Object.fromEntries(months.map((target) => [target, convert(totalOf(category, target))])),
    }),
  );

  return (
    <Card
      title="Categories by month"
      description="The darker the shade, the more recent the month"
    >
      <ComparisonBars data={data} months={months} />
    </Card>
  );
}
