'use client';

import type { Category } from '@/entities/category';
import type { CategoryTotal } from '@/entities/statistics';
import { formatMonth } from '@/shared/lib/month';
import { Card } from '@/shared/ui/card';
import { getCategorySlices } from '../model/category-slices';
import { CategoryPie } from './category-pie';

interface Props {
  month: string;
  /** Категорії витрат. */
  categories: Category[];
  totals: CategoryTotal[];
}

/** Витрати за категоріями одного місяця, без вибору періоду. */
export function MonthCategories({ month, categories, totals }: Props) {
  const { slices, total } = getCategorySlices(categories, totals);
  return (
    <Card title="Expenses by category" description={formatMonth(month)}>
      {slices.length > 0 ? (
        <CategoryPie slices={slices} total={total} />
      ) : (
        <p className="text-sm text-muted">No expenses in {formatMonth(month)}.</p>
      )}
    </Card>
  );
}
