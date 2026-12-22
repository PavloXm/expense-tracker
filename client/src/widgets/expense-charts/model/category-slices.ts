import type { Category } from '@/entities/category';
import type { CategoryTotal } from '@/entities/statistics';
import { CATEGORY_COLORS, FALLBACK_COLOR } from '@/shared/config/chart';
import { sumMoney } from '@/shared/lib/format';

/** Колір залежить від місця категорії у списку, тож порядок `categories` має бути сталим. */
export function getCategorySlices(categories: Category[], totals: CategoryTotal[]) {
  const slices = categories
    .map((category, index) => ({
      name: category.name,
      value: totals.find((row) => row.category_id === category.id)?.total ?? 0,
      fill: CATEGORY_COLORS[index] ?? FALLBACK_COLOR,
    }))
    .filter((slice) => slice.value > 0)
    .sort((a, b) => b.value - a.value);
  return { slices, total: sumMoney(slices.map((slice) => slice.value)) };
}
